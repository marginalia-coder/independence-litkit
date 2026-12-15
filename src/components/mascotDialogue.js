// M5-A: curated, spoiler-safe dialogue. Source IDs refer to the approved LitKit data.
// No storage, remote calls, or autonomous messages. Route-level context only.
export const mascotDialogue = {
  home: [
    { text: 'Three sisters, three ideas of freedom. Shall we meet them?', label: 'Start with Priya', href: '/characters?character=priya', source: 'characters/major.json:priya' },
    { text: 'A family story and a nation in transition. Which thread shall we follow first?', label: 'Explore the plot', href: '/plot?event=p1-01', source: 'plot/part1.json:p1-01' },
    { text: 'So many stories to discover. So little time for naps! Why not begin with a theme?', label: 'Freedom and Independence', href: '/themes?theme=independence', source: 'themes.json:independence' },
  ],
  plot: [
    { text: 'The wealthy Somnath encourages Nabakumar to support Priya’s medical ambitions. How do financial resources shape the choices available to women?', label: 'Explore Gender and Agency', href: '/themes?theme=gender', source: 'plot/part1.json:p1-04' },
    { text: 'The story opens in Ranipur in August 1946, the month of Direct Action Day. The historical timeline helps place the opening in context.', label: 'Direct Action Day', href: '/history?view=timeline&entry=direct-action-day', source: 'plot/part1.json:part1' },
    { text: 'Jamini and Priya clash over Priya’s familiarity with Amit. What matters most to Jamini?', label: 'Meet Jamini', href: '/characters?character=jamini', source: 'plot/part1.json:p1-02' },
  ],
  characters: [
    { text: 'Priya wants to become a doctor, like her father. What might that ambition mean for her independence?', label: 'Gender and Agency', href: '/themes?theme=gender', source: 'characters/major.json:priya' },
    { text: 'Jamini and her sisters face different expectations. I wonder how those shape their ideas of freedom.', label: 'Meet Jamini', href: '/characters?character=jamini', source: 'characters/major.json:jamini' },
    { text: 'Deepa is the eldest sister. How might family expectations shape the choices she makes?', label: 'Meet Deepa', href: '/characters?character=deepa', source: 'characters/major.json:deepa' },
  ],
  history: [
    { text: 'Bengal experienced territorial division long before 1947. History has more than one beginning.', label: 'First Partition of Bengal', href: '/history?view=timeline&entry=first-partition-of-bengal', source: 'history/timeline.json:first-partition-of-bengal' },
    { text: 'The boundary decisions for Bengal and Punjab were published after independence. Imagine the uncertainty that meant for families.', label: 'The Radcliffe Award', href: '/history?view=timeline&entry=publication-of-the-radcliffe-award', source: 'history/timeline.json:publication-of-the-radcliffe-award' },
    { text: 'A nation can gain freedom while individuals still face restrictions. Shall we follow that idea into the novel?', label: 'Freedom and Independence', href: '/themes?theme=independence', source: 'history/context.json:the-british-raj' },
  ],
  themes: [
    { text: 'Can independence coexist with depending on other people? That is a question worth curling up with.', label: 'Freedom and Independence', href: '/themes?theme=independence', source: 'themes.json:independence' },
    { text: 'Education, work and marriage offer different possibilities for agency. Priya is one place to begin exploring them.', label: 'Explore Priya', href: '/characters?character=priya', source: 'themes.json:gender' },
    { text: 'Sisterhood can hold affection and rivalry at the same time. What do the sisters owe one another?', label: 'Sisterhood and Family', href: '/themes?theme=sisterhood', source: 'themes.json:sisterhood' },
  ],
  context: [
    { text: 'Divakaruni grew up hearing accounts of Partition from her mother and grandfather. Family memory helped shape this novel.', label: 'Making the Novel', href: '/context?tab=making', source: 'context/making.json:memories' },
    { text: 'Her writing often foregrounds women whose perspectives are marginalised. That is a useful lens for reading the sisters.', label: 'About the author', href: '/context?tab=author', source: 'context/author.json:women-storytelling' },
    { text: 'The Last Queen came before Independence and helped inspire it. Another book for our reading pile?', label: 'Beyond the Novel', href: '/context?tab=beyond', source: 'context/beyond.json:last-queen' },
  ],
  'test-yourself': [
    { text: 'Take your time. You can revisit the opening before testing your recall.', label: 'Revisit the opening', href: '/plot?event=p1-01', source: 'plot/part1.json:p1-01' },
    { text: 'Mixing up the sisters? Priya’s profile is a lovely place to start refreshing your memory.', label: 'Start with Priya', href: '/characters?character=priya', source: 'characters/major.json:priya' },
    { text: 'Try connecting an event to a theme rather than memorising isolated facts. What does freedom mean here?', label: 'Freedom and Independence', href: '/themes?theme=independence', source: 'themes.json:independence' },
  ],
}
export function getDialogueRoute(hash = '') {
  const slug = hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '')
  return Object.hasOwn(mascotDialogue, slug) ? slug : 'home'
}
