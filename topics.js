/* The fifteen jobs: what each is called, the ground it is printed on, and one line about it. */
export const JOBS = [
  { id: 'demand', title: 'How to find out what people want before you build', name: 'Finding what people want', short: 'Demand', ground: '#a9d6e5', line: 'Go and look before you build.' },
  { id: 'selling', title: 'Founder-led sales: how to sell when you’re the whole team', name: 'Selling', short: 'Selling', ground: '#ffd166', line: 'From the first message to the signed deal.' },
  { id: 'marketing', title: 'Small business marketing when there’s no marketing team', name: 'Marketing and brand', short: 'Marketing', ground: '#ffab4a', line: 'Being noticed, named and remembered.' },
  { id: 'growth', title: 'Customer retention and growth: how to get people to come back', name: 'Growth and keeping people', short: 'Growth', ground: '#a8dc8e', line: 'When people come once and don’t come back.' },
  { id: 'strategy', title: 'Strategy and pricing: what to build, drop and charge', name: 'Strategy and pricing', short: 'Strategy', ground: '#ff9b7a', line: 'What to pick, what to drop, what to charge.' },
  { id: 'design', title: 'Design and taste: how to tell what good looks like', name: 'Design and taste', short: 'Design', ground: '#ffe45c', line: 'Deciding what good looks like.' },
  { id: 'building', title: 'How to build software with AI when you don’t code', name: 'Building with AI', short: 'Building', ground: '#8fd0f5', line: 'Shipping software when you don’t write code.' },
  { id: 'security', title: 'AI security for small businesses: agents, data and clients', name: 'Security and trust', short: 'Security', ground: '#c7d0ff', line: 'What AI may touch, and what clients will ask.' },
  { id: 'operating', title: 'How to run a business alone: priorities, deadlines, numbers', name: 'Running the work', short: 'Operations', ground: '#b9e4c9', line: 'Plans, deadlines and simple numbers.' },
  { id: 'people', title: 'Difficult conversations with clients, bosses and first hires', name: 'Clients, bosses and helpers', short: 'People', ground: '#ffb8ad', line: 'Hard talks, and the first person you pay.' },
  { id: 'speaking', title: 'How to write and speak so people act', name: 'Writing and speaking', short: 'Writing', ground: '#ffc7d9', line: 'Decks, updates, pages and calls.' },
  { id: 'self', title: 'How to work for yourself without burning out', name: 'Energy and focus', short: 'Energy', ground: '#a9a6f0', line: 'Doing all of this without burning out.' },
  { id: 'careers', title: 'How to get your next job and negotiate the offer', name: 'Careers and pay', short: 'Careers', ground: '#7fd6c9', line: 'Finding the next role, and what to ask for.' },
  { id: 'future', title: 'The future of work with AI, and how sure the guests are', name: 'Where AI and work are going', short: 'The future', ground: '#cdf35a', line: 'What guests expect, and how sure they are.' },
  { id: 'founder', title: 'Starting a company: money, risk and life as a founder', name: 'Founder life, art and community', short: 'Founder life', ground: '#ff94ad', line: 'Money, making things and the people around you.' },
];
export const JOB = Object.fromEntries(JOBS.map(j => [j.id, j]));

/** Which hat each of the library's shelves belongs to. */
export const SHELF = { demand: 'demand', selling: 'selling', marketing: 'marketing', growth: 'growth', retention: 'growth', strategy: 'strategy', pricing: 'strategy',
  design: 'design', judgment: 'design', building: 'building', aiproduct: 'building', trust: 'security', operating: 'operating', data: 'operating',
  people: 'people', influence: 'people', communication: 'speaking', self: 'self', career: 'careers', future: 'future', founder: 'founder', community: 'founder' };

export const STAGES = { now: 'Works alone', customers: 'Needs customers', team: 'Needs a team', job: 'For a job' };
/** The ten moves, each under the hat it belongs to. */
export const MOVES = ['operating', 'selling', 'marketing', 'strategy', 'demand', 'growth', 'design', 'security', 'building', 'careers'];
