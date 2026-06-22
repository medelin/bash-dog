// Theme definitions for bash.dog
// Inspired by popular code editor themes

export interface ThemeColors {
  // Base colors
  background: string
  backgroundSecondary: string
  backgroundTertiary: string
  foreground: string
  foregroundMuted: string
  foregroundSubtle: string
  
  // Brand/accent colors
  primary: string
  primaryHover: string
  secondary: string
  
  // Semantic colors
  success: string
  warning: string
  error: string
  info: string
  
  // UI elements
  border: string
  borderHover: string
  input: string
  inputFocus: string
  
  // Quote-specific
  quoteBackground: string
  quoteBorder: string
  voteUp: string
  voteDown: string
  
  // Code/terminal feel
  codeBackground: string
  codeText: string
}

export interface Theme {
  id: string
  name: string
  description: string
  type: 'dark' | 'light' | 'system'
  colors: ThemeColors
}

export const themes: Record<string, Theme> = {
  // Classic bash.org inspired
  'bash-classic': {
    id: 'bash-classic',
    name: 'Bash Classic',
    description: 'Classic bash.org retro style',
    type: 'light',
    colors: {
      background: '#ffffff',
      backgroundSecondary: '#f5f5f5',
      backgroundTertiary: '#eeeeee',
      foreground: '#000000',
      foregroundMuted: '#666666',
      foregroundSubtle: '#999999',
      primary: '#0000ff',
      primaryHover: '#0000cc',
      secondary: '#990000',
      success: '#008800',
      warning: '#cc8800',
      error: '#cc0000',
      info: '#0066cc',
      border: '#cccccc',
      borderHover: '#999999',
      input: '#ffffff',
      inputFocus: '#ffffcc',
      quoteBackground: '#f9f9f9',
      quoteBorder: '#dddddd',
      voteUp: '#008800',
      voteDown: '#cc0000',
      codeBackground: '#f0f0f0',
      codeText: '#333333',
    },
  },

  // Tokyo Night
  'tokyonight': {
    id: 'tokyonight',
    name: 'Tokyo Night',
    description: 'A clean dark theme that celebrates the lights of Tokyo',
    type: 'dark',
    colors: {
      background: '#1a1b26',
      backgroundSecondary: '#16161e',
      backgroundTertiary: '#1f2335',
      foreground: '#c0caf5',
      foregroundMuted: '#a9b1d6',
      foregroundSubtle: '#565f89',
      primary: '#7aa2f7',
      primaryHover: '#89b4fa',
      secondary: '#bb9af7',
      success: '#9ece6a',
      warning: '#e0af68',
      error: '#f7768e',
      info: '#7dcfff',
      border: '#292e42',
      borderHover: '#3b4261',
      input: '#1f2335',
      inputFocus: '#292e42',
      quoteBackground: '#1f2335',
      quoteBorder: '#292e42',
      voteUp: '#9ece6a',
      voteDown: '#f7768e',
      codeBackground: '#16161e',
      codeText: '#c0caf5',
    },
  },

  // Tokyo Night Moon
  'tokyonight-moon': {
    id: 'tokyonight-moon',
    name: 'Tokyo Night Moon',
    description: 'Tokyo Night with a moonlit palette',
    type: 'dark',
    colors: {
      background: '#222436',
      backgroundSecondary: '#1e2030',
      backgroundTertiary: '#2f334d',
      foreground: '#c8d3f5',
      foregroundMuted: '#b4c0e4',
      foregroundSubtle: '#636da6',
      primary: '#82aaff',
      primaryHover: '#91b4ff',
      secondary: '#c099ff',
      success: '#c3e88d',
      warning: '#ffc777',
      error: '#ff757f',
      info: '#86e1fc',
      border: '#2f334d',
      borderHover: '#444a73',
      input: '#2f334d',
      inputFocus: '#444a73',
      quoteBackground: '#2f334d',
      quoteBorder: '#444a73',
      voteUp: '#c3e88d',
      voteDown: '#ff757f',
      codeBackground: '#1e2030',
      codeText: '#c8d3f5',
    },
  },

  // Catppuccin Mocha
  'catppuccin-mocha': {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    description: 'Soothing pastel theme for the high-spirited',
    type: 'dark',
    colors: {
      background: '#1e1e2e',
      backgroundSecondary: '#181825',
      backgroundTertiary: '#313244',
      foreground: '#cdd6f4',
      foregroundMuted: '#bac2de',
      foregroundSubtle: '#6c7086',
      primary: '#89b4fa',
      primaryHover: '#b4befe',
      secondary: '#cba6f7',
      success: '#a6e3a1',
      warning: '#f9e2af',
      error: '#f38ba8',
      info: '#89dceb',
      border: '#313244',
      borderHover: '#45475a',
      input: '#313244',
      inputFocus: '#45475a',
      quoteBackground: '#313244',
      quoteBorder: '#45475a',
      voteUp: '#a6e3a1',
      voteDown: '#f38ba8',
      codeBackground: '#181825',
      codeText: '#cdd6f4',
    },
  },

  // Catppuccin Latte
  'catppuccin-latte': {
    id: 'catppuccin-latte',
    name: 'Catppuccin Latte',
    description: 'Light and creamy Catppuccin variant',
    type: 'light',
    colors: {
      background: '#eff1f5',
      backgroundSecondary: '#e6e9ef',
      backgroundTertiary: '#dce0e8',
      foreground: '#4c4f69',
      foregroundMuted: '#5c5f77',
      foregroundSubtle: '#9ca0b0',
      primary: '#1e66f5',
      primaryHover: '#7287fd',
      secondary: '#8839ef',
      success: '#40a02b',
      warning: '#df8e1d',
      error: '#d20f39',
      info: '#04a5e5',
      border: '#dce0e8',
      borderHover: '#bcc0cc',
      input: '#e6e9ef',
      inputFocus: '#dce0e8',
      quoteBackground: '#e6e9ef',
      quoteBorder: '#dce0e8',
      voteUp: '#40a02b',
      voteDown: '#d20f39',
      codeBackground: '#dce0e8',
      codeText: '#4c4f69',
    },
  },

  // Gruvbox Dark
  'gruvbox-dark': {
    id: 'gruvbox-dark',
    name: 'Gruvbox Dark',
    description: 'Retro groove color scheme',
    type: 'dark',
    colors: {
      background: '#282828',
      backgroundSecondary: '#1d2021',
      backgroundTertiary: '#3c3836',
      foreground: '#ebdbb2',
      foregroundMuted: '#d5c4a1',
      foregroundSubtle: '#928374',
      primary: '#83a598',
      primaryHover: '#8ec07c',
      secondary: '#d3869b',
      success: '#b8bb26',
      warning: '#fabd2f',
      error: '#fb4934',
      info: '#83a598',
      border: '#3c3836',
      borderHover: '#504945',
      input: '#3c3836',
      inputFocus: '#504945',
      quoteBackground: '#3c3836',
      quoteBorder: '#504945',
      voteUp: '#b8bb26',
      voteDown: '#fb4934',
      codeBackground: '#1d2021',
      codeText: '#ebdbb2',
    },
  },

  // Gruvbox Light
  'gruvbox-light': {
    id: 'gruvbox-light',
    name: 'Gruvbox Light',
    description: 'Light variant of the retro groove scheme',
    type: 'light',
    colors: {
      background: '#fbf1c7',
      backgroundSecondary: '#f2e5bc',
      backgroundTertiary: '#ebdbb2',
      foreground: '#3c3836',
      foregroundMuted: '#504945',
      foregroundSubtle: '#928374',
      primary: '#076678',
      primaryHover: '#427b58',
      secondary: '#8f3f71',
      success: '#79740e',
      warning: '#b57614',
      error: '#9d0006',
      info: '#076678',
      border: '#d5c4a1',
      borderHover: '#bdae93',
      input: '#f2e5bc',
      inputFocus: '#ebdbb2',
      quoteBackground: '#f2e5bc',
      quoteBorder: '#ebdbb2',
      voteUp: '#79740e',
      voteDown: '#9d0006',
      codeBackground: '#ebdbb2',
      codeText: '#3c3836',
    },
  },

  // Nord
  'nord': {
    id: 'nord',
    name: 'Nord',
    description: 'Arctic, north-bluish color palette',
    type: 'dark',
    colors: {
      background: '#2e3440',
      backgroundSecondary: '#242933',
      backgroundTertiary: '#3b4252',
      foreground: '#eceff4',
      foregroundMuted: '#e5e9f0',
      foregroundSubtle: '#d8dee9',
      primary: '#88c0d0',
      primaryHover: '#8fbcbb',
      secondary: '#b48ead',
      success: '#a3be8c',
      warning: '#ebcb8b',
      error: '#bf616a',
      info: '#81a1c1',
      border: '#3b4252',
      borderHover: '#434c5e',
      input: '#3b4252',
      inputFocus: '#434c5e',
      quoteBackground: '#3b4252',
      quoteBorder: '#434c5e',
      voteUp: '#a3be8c',
      voteDown: '#bf616a',
      codeBackground: '#242933',
      codeText: '#eceff4',
    },
  },

  // Dracula
  'dracula': {
    id: 'dracula',
    name: 'Dracula',
    description: 'A dark theme for vampires',
    type: 'dark',
    colors: {
      background: '#282a36',
      backgroundSecondary: '#21222c',
      backgroundTertiary: '#44475a',
      foreground: '#f8f8f2',
      foregroundMuted: '#e2e2dc',
      foregroundSubtle: '#6272a4',
      primary: '#bd93f9',
      primaryHover: '#ff79c6',
      secondary: '#ff79c6',
      success: '#50fa7b',
      warning: '#f1fa8c',
      error: '#ff5555',
      info: '#8be9fd',
      border: '#44475a',
      borderHover: '#6272a4',
      input: '#44475a',
      inputFocus: '#6272a4',
      quoteBackground: '#44475a',
      quoteBorder: '#6272a4',
      voteUp: '#50fa7b',
      voteDown: '#ff5555',
      codeBackground: '#21222c',
      codeText: '#f8f8f2',
    },
  },

  // One Dark
  'one-dark': {
    id: 'one-dark',
    name: 'One Dark',
    description: 'Atom One Dark theme',
    type: 'dark',
    colors: {
      background: '#282c34',
      backgroundSecondary: '#21252b',
      backgroundTertiary: '#2c313c',
      foreground: '#abb2bf',
      foregroundMuted: '#9da5b4',
      foregroundSubtle: '#5c6370',
      primary: '#61afef',
      primaryHover: '#528bff',
      secondary: '#c678dd',
      success: '#98c379',
      warning: '#e5c07b',
      error: '#e06c75',
      info: '#56b6c2',
      border: '#3e4451',
      borderHover: '#4b5263',
      input: '#2c313c',
      inputFocus: '#3e4451',
      quoteBackground: '#2c313c',
      quoteBorder: '#3e4451',
      voteUp: '#98c379',
      voteDown: '#e06c75',
      codeBackground: '#21252b',
      codeText: '#abb2bf',
    },
  },

  // Ayu Dark
  'ayu-dark': {
    id: 'ayu-dark',
    name: 'Ayu Dark',
    description: 'Simple, bright colors',
    type: 'dark',
    colors: {
      background: '#0a0e14',
      backgroundSecondary: '#0d1017',
      backgroundTertiary: '#1f2430',
      foreground: '#b3b1ad',
      foregroundMuted: '#9d9b97',
      foregroundSubtle: '#5c6773',
      primary: '#39bae6',
      primaryHover: '#59c2ff',
      secondary: '#d2a6ff',
      success: '#c2d94c',
      warning: '#ffb454',
      error: '#ff3333',
      info: '#39bae6',
      border: '#1f2430',
      borderHover: '#2d3640',
      input: '#1f2430',
      inputFocus: '#2d3640',
      quoteBackground: '#1f2430',
      quoteBorder: '#2d3640',
      voteUp: '#c2d94c',
      voteDown: '#ff3333',
      codeBackground: '#0d1017',
      codeText: '#b3b1ad',
    },
  },

  // Kanagawa
  'kanagawa': {
    id: 'kanagawa',
    name: 'Kanagawa',
    description: 'Inspired by the colors of the Kanagawa wave',
    type: 'dark',
    colors: {
      background: '#1f1f28',
      backgroundSecondary: '#16161d',
      backgroundTertiary: '#2a2a37',
      foreground: '#dcd7ba',
      foregroundMuted: '#c8c093',
      foregroundSubtle: '#727169',
      primary: '#7e9cd8',
      primaryHover: '#7fb4ca',
      secondary: '#957fb8',
      success: '#98bb6c',
      warning: '#e6c384',
      error: '#c34043',
      info: '#7fb4ca',
      border: '#2a2a37',
      borderHover: '#363646',
      input: '#2a2a37',
      inputFocus: '#363646',
      quoteBackground: '#2a2a37',
      quoteBorder: '#363646',
      voteUp: '#98bb6c',
      voteDown: '#c34043',
      codeBackground: '#16161d',
      codeText: '#dcd7ba',
    },
  },

  // Everforest
  'everforest': {
    id: 'everforest',
    name: 'Everforest',
    description: 'Comfortable and pleasant green forest',
    type: 'dark',
    colors: {
      background: '#2d353b',
      backgroundSecondary: '#272e33',
      backgroundTertiary: '#343f44',
      foreground: '#d3c6aa',
      foregroundMuted: '#c5b998',
      foregroundSubtle: '#859289',
      primary: '#83c092',
      primaryHover: '#a7c080',
      secondary: '#d699b6',
      success: '#a7c080',
      warning: '#dbbc7f',
      error: '#e67e80',
      info: '#7fbbb3',
      border: '#343f44',
      borderHover: '#475258',
      input: '#343f44',
      inputFocus: '#475258',
      quoteBackground: '#343f44',
      quoteBorder: '#475258',
      voteUp: '#a7c080',
      voteDown: '#e67e80',
      codeBackground: '#272e33',
      codeText: '#d3c6aa',
    },
  },

  // Matrix
  'matrix': {
    id: 'matrix',
    name: 'Matrix',
    description: 'Follow the white rabbit',
    type: 'dark',
    colors: {
      background: '#0d0d0d',
      backgroundSecondary: '#000000',
      backgroundTertiary: '#1a1a1a',
      foreground: '#00ff00',
      foregroundMuted: '#00cc00',
      foregroundSubtle: '#009900',
      primary: '#00ff00',
      primaryHover: '#33ff33',
      secondary: '#00cc00',
      success: '#00ff00',
      warning: '#ccff00',
      error: '#ff0000',
      info: '#00ffff',
      border: '#003300',
      borderHover: '#006600',
      input: '#001a00',
      inputFocus: '#003300',
      quoteBackground: '#001a00',
      quoteBorder: '#003300',
      voteUp: '#00ff00',
      voteDown: '#ff0000',
      codeBackground: '#000000',
      codeText: '#00ff00',
    },
  },

  // System (follows OS preference)
  'system': {
    id: 'system',
    name: 'System',
    description: 'Follows your system preference',
    type: 'system',
    colors: {
      // Default to dark colors, will be overridden by CSS media query
      background: '#1a1b26',
      backgroundSecondary: '#16161e',
      backgroundTertiary: '#1f2335',
      foreground: '#c0caf5',
      foregroundMuted: '#a9b1d6',
      foregroundSubtle: '#565f89',
      primary: '#7aa2f7',
      primaryHover: '#89b4fa',
      secondary: '#bb9af7',
      success: '#9ece6a',
      warning: '#e0af68',
      error: '#f7768e',
      info: '#7dcfff',
      border: '#292e42',
      borderHover: '#3b4261',
      input: '#1f2335',
      inputFocus: '#292e42',
      quoteBackground: '#1f2335',
      quoteBorder: '#292e42',
      voteUp: '#9ece6a',
      voteDown: '#f7768e',
      codeBackground: '#16161e',
      codeText: '#c0caf5',
    },
  },
}

export const themeList = Object.values(themes)
export const darkThemes = themeList.filter(t => t.type === 'dark')
export const lightThemes = themeList.filter(t => t.type === 'light')
export const defaultTheme = themes['tokyonight']
