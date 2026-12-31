import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const LOGIN = 'Akamhiwa'
const statsFile = new URL('./stats.json', import.meta.url)
const DAY = 86_400_000

const queryGitHub = (query, variables = {}) => {
  const fields = Object.entries(variables).flatMap(([name, value]) => ['-f', `${name}=${value}`])
  const response = execFileSync('gh', ['api', 'graphql', '-f', `query=${query}`, ...fields], { encoding: 'utf8' })
  return JSON.parse(response).data
}

const fetchYear = year =>
  queryGitHub(
    `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
    { login: LOGIN, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
  ).user.contributionsCollection.contributionCalendar

const findLongestStreak = days => {
  let longest = 0
  let current = 0
  let previous = 0
  for (const { date, contributionCount } of days) {
    const time = Date.parse(date)
    if (contributionCount === 0) current = 0
    else current = time - previous === DAY ? current + 1 : 1
    previous = time
    longest = Math.max(longest, current)
  }
  return longest
}

const fetchLanguages = () => {
  const { viewer } = queryGitHub(
    `{viewer{repositories(first:100,ownerAffiliations:OWNER,isFork:false){nodes{languages(first:20,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}`,
  )
  const sizes = new Map()
  for (const { languages } of viewer.repositories.nodes) {
    for (const { size, node } of languages.edges) {
      sizes.set(node.name, { color: node.color, size: size + (sizes.get(node.name)?.size ?? 0) })
    }
  }
  const total = [...sizes.values()].reduce((sum, { size }) => sum + size, 0)
  return [...sizes]
    .map(([name, { color, size }]) => ({ name, color, percent: Number(((size / total) * 100).toFixed(1)) }))
    .sort((first, second) => second.percent - first.percent)
    .slice(0, 5)
}

const fetchCommitTotal = () =>
  Number(execFileSync('gh', ['api', '-X', 'GET', 'search/commits', '-f', `q=author:${LOGIN}`, '--jq', '.total_count'], { encoding: 'utf8' }))

const canSeePrivateRepositories = () => !process.env.GITHUB_ACTIONS

const saved = JSON.parse(readFileSync(statsFile, 'utf8'))
const { contributionYears, contributionCalendar } = queryGitHub(
  `query($login:String!){user(login:$login){contributionsCollection{contributionYears contributionCalendar{totalContributions}}}}`,
  { login: LOGIN },
).user.contributionsCollection
const years = [...contributionYears].sort().map(fetchYear)
const today = new Date().toISOString().slice(0, 10)
const days = years.flatMap(({ weeks }) => weeks.flatMap(({ contributionDays }) => contributionDays)).filter(({ date }) => date <= today)

const stats = {
  commits: canSeePrivateRepositories() ? fetchCommitTotal() : saved.commits,
  lastYear: contributionCalendar.totalContributions,
  longestStreak: findLongestStreak(days),
  bestDay: Math.max(...days.map(({ contributionCount }) => contributionCount)),
  languages: canSeePrivateRepositories() ? fetchLanguages() : saved.languages,
}
writeFileSync(statsFile, `${JSON.stringify(stats, null, 2)}\n`)
