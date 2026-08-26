export const INITIAL_SEED_NOTES = [
  {
    id: 1,
    title: 'Work To-Do',
    type: 'checklist',
    color: 'yellow',
    pin_style: 'pin_red',
    category: 'home',
    items: [
      { id: '1', text: 'Finish blog draft', completed: true },
      { id: '2', text: 'SEO keyword research', completed: true },
      { id: '3', text: 'Client report', completed: false },
      { id: '4', text: 'Team meeting', completed: false }
    ],
    content: '',
    author: '',
    doodle: '',
    due_date: '27 May, 2025',
    is_archived: 0
  },
  {
    id: 2,
    title: 'Blog Ideas',
    type: 'bullet',
    color: 'pink',
    pin_style: 'tape_translucent',
    category: 'notes',
    items: [
      { id: '1', text: 'Singapore travel guide' },
      { id: '2', text: 'Hidden places in Bali' },
      { id: '3', text: 'Vietnam itinerary tips' },
      { id: '4', text: 'SEO for beginners' }
    ],
    content: '',
    author: '',
    doodle: '',
    due_date: '27 May, 2025',
    is_archived: 0
  },
  {
    id: 3,
    title: 'Reminder',
    type: 'text',
    color: 'blue',
    pin_style: 'pin_blue',
    category: 'reminders',
    items: [],
    content: 'Team meeting\ntomorrow at 11:00 AM',
    author: '',
    doodle: 'star',
    due_date: '27 May, 2025',
    is_archived: 0
  },
  {
    id: 4,
    title: 'Daily Goals',
    type: 'checklist',
    color: 'green',
    pin_style: 'tape_translucent',
    category: 'home',
    items: [
      { id: '1', text: 'Write 1500 words', completed: true },
      { id: '2', text: 'Publish 1 blog', completed: true },
      { id: '3', text: 'Backlink outreach', completed: false },
      { id: '4', text: '30 min exercise', completed: false }
    ],
    content: '',
    author: '',
    doodle: '',
    due_date: '27 May, 2025',
    is_archived: 0
  },
  {
    id: 5,
    title: 'Quotes',
    type: 'quote',
    color: 'purple',
    pin_style: 'tape_translucent',
    category: 'notes',
    items: [],
    content: '"The expert in anything was once a beginner."',
    author: 'Helen Hayes',
    doodle: 'heart',
    due_date: '27 May, 2025',
    is_archived: 0
  },
  {
    id: 6,
    title: 'Content Plan',
    type: 'bullet',
    color: 'cyan',
    pin_style: 'pin_green',
    category: 'notes',
    items: [
      { id: '1', text: 'Week 1 - Singapore' },
      { id: '2', text: 'Week 2 - Vietnam' },
      { id: '3', text: 'Week 3 - Thailand' },
      { id: '4', text: 'Week 4 - Goa' }
    ],
    content: '',
    author: '',
    doodle: '',
    due_date: '27 May, 2025',
    is_archived: 0
  },
  {
    id: 7,
    title: 'Shopping List',
    type: 'bullet',
    color: 'peach',
    pin_style: 'tape_translucent',
    category: 'notes',
    items: [
      { id: '1', text: 'Notebook' },
      { id: '2', text: 'Pen' },
      { id: '3', text: 'Headphones' },
      { id: '4', text: 'Coffee' }
    ],
    content: '',
    author: '',
    doodle: 'cart',
    due_date: '27 May, 2025',
    is_archived: 0
  },
  {
    id: 8,
    title: "Don't Forget!",
    type: 'text',
    color: 'hotpink',
    pin_style: 'pin_pink',
    category: 'reminders',
    items: [],
    content: 'Call the client\nabout the project\nupdate.',
    author: '',
    doodle: 'line',
    due_date: '27 May, 2025',
    is_archived: 0
  }
];

export const LocalStore = {
  getNotes() {
    try {
      const data = localStorage.getItem('stickynotes_local_notes');
      if (!data) {
        this.saveNotes(INITIAL_SEED_NOTES);
        return INITIAL_SEED_NOTES;
      }
      return JSON.parse(data);
    } catch (e) {
      return INITIAL_SEED_NOTES;
    }
  },
  saveNotes(notes) {
    localStorage.setItem('stickynotes_local_notes', JSON.stringify(notes));
  }
};
