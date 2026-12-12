export const formatDzd = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' DA'
export const fullName = (p) => [p.brand, p.title].filter(Boolean).join(' ')
export const discountOf = (p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0)
