// Joins the class names that are set: cx('cap', hot && 'hot') → 'cap hot'
export default function cx(...names) {
    return names.filter(Boolean).join(' ')
}
