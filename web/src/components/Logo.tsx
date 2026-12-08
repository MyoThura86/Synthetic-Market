export function Logo({ light = false, title = 'ကူညီ' }: { light?: boolean; title?: string }) {
  return (
    <div className={light ? 'logo light' : 'logo'}>
      <img className="logo-mark" src="/logo.png" alt="" />
      <span>
        {title}
        {title === 'ကူညီ' && <small>Coffee Shop Simulator</small>}
      </span>
    </div>
  )
}
