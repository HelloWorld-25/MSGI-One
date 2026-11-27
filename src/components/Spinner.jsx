export default function Spinner({ className = '' }) {
  return (
    <div className={`flex items-center justify-center p-10 ${className}`}>
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-navy" />
    </div>
  )
}