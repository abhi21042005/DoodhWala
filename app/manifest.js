export default function manifest() {
  return {
    id: '/',
    name: 'DoodhWala — Farm Fresh Every Day',
    short_name: 'DoodhWala',
    description: 'Cow milk subscriptions and local dairy delivery management.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF8F0',
    theme_color: '#234D35',
    icons: [{ src: '/images/viva/milk-bottle.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
  };
}
