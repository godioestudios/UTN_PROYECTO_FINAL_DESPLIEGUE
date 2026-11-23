const MEMBER_COLORS = ['#2BAC76', '#1264A3', '#E01E5A', '#ECB22E', '#611F69', '#E8912D', '#0EB07D', '#C239B3']

export function getMemberColor(member_name = '') {
  let hash = 0
  for (let i = 0; i < member_name.length; i++) {
    hash = (hash + member_name.charCodeAt(i)) % MEMBER_COLORS.length
  }
  return MEMBER_COLORS[hash]
}

export function getInitial(name = '') {
  return name.charAt(0).toUpperCase()
}
