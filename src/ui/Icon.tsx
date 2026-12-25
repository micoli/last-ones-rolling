const PATHS = {
  pause: 'M7 4h4v16H7zM13 4h4v16h-4z',
  play: 'M7 3.5 20 12 7 20.5z',
  back: 'M15.5 3.5 7 12l8.5 8.5 2.3-2.3L11.6 12l6.2-6.2z',
  road: 'M8.5 3h7L20 21H4zM11 5v3h2V5zm-.3 5v4h2.6v-4zm-.3 6v4h3.2v-4z',
  wrench: 'M21 6.5a5 5 0 0 1-6.7 4.7L7 18.5a2.1 2.1 0 0 1-3-3l7.3-7.3A5 5 0 0 1 17.5 2.9L14.5 6l3.2 3.2 3.1-3.1z',
  sliders: 'M4 6h9v2.5H4zM17 4h2.5v6.5H17V8.5h-1.5V6H17zM4 15.5h3v2.5H4zM8.5 13.5H11V20H8.5zM12.5 15.5H20V18h-7.5z',
  install: 'M10.7 3h2.6v8.2l3-3 1.9 1.9L12 16.3l-6.2-6.2 1.9-1.9 3 3zM4 18.4h16V21H4z',
  star: 'm12 2.5 2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.3-6 3.3 1.3-6.7-5-4.6 6.8-.8z',
  trophy:
    'M7 3h10v2h4v3a4 4 0 0 1-4.3 4 5 5 0 0 1-3.4 2.8V18H17v3H7v-3h3.7v-3.2A5 5 0 0 1 7.3 12 4 4 0 0 1 3 8V5h4zM5 7v1a2 2 0 0 0 2 2V7zm12 0v3a2 2 0 0 0 2-2V7z',
  lock: 'M7 10V7.5a5 5 0 0 1 10 0V10h1.5v11h-13V10zm2.6 0h4.8V7.5a2.4 2.4 0 0 0-4.8 0z',
  skull:
    'M12 3a8 8 0 0 0-8 8c0 2.6 1.2 4.6 3 5.9V20h10v-3.1c1.8-1.3 3-3.3 3-5.9a8 8 0 0 0-8-8M8.8 13.5a2 2 0 1 1 0-4 2 2 0 0 1 0 4m6.4 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4M11 17l1-2.5 1 2.5z',
}

export type IconName = keyof typeof PATHS

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} fillRule="evenodd" />
  </svg>
)
