import localFont from 'next/font/local'

// What is read at length, a project's page, is set in plain type; the painted
// letters stay on the packages and the shelves. Both under the SIL Open Font
// License, see src/assets/fonts. Chinese comes from the reader's own device.
export const heading = localFont({ src: '../../assets/fonts/SourceSerif4-latin.woff2', weight: '600', fallback: ['Georgia', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', 'sans-serif'], variable: '--heading' })
export const reading = localFont({ src: '../../assets/fonts/SourceSans3-latin.woff2', weight: '400 700', fallback: ['Helvetica Neue', 'Arial', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', 'sans-serif'], variable: '--reading' })
