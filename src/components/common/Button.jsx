export const Button = ({ children, onClick, variant = 'primary', type = 'button', className = '' }) => {
  const base = 'px-4 py-2 rounded-lg font-medium transition-all focus:ring-2 focus:ring-offset-2'
  const variants = {
    primary: 'bg-primary text-white hover:bg-sky-600 focus:ring-primary',
    secondary: 'bg-secondary text-white hover:bg-indigo-600 focus:ring-secondary',
    danger: 'bg-danger text-white hover:bg-red-600 focus:ring-red-500',
    outline: 'border-2 border-gray-300 text-gray-700 hover:bg-gray-100 focus:ring-gray-400',
  }

  return (
    <button type={type} onClick={onClick} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  )
}