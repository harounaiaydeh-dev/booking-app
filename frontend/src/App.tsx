import { CustomerPages } from './pages/CustomerPages'
import { DetailerPages } from './pages/DetailerPages'
import { GoToContext, usePath } from './usePath'

export function App() {
  const [path, goTo] = usePath()
  const forDetailer = path === '/detailer' || path.startsWith('/detailer/')
  return (
    <GoToContext value={goTo}>
      {forDetailer ? <DetailerPages path={path} goTo={goTo} /> : <CustomerPages path={path} goTo={goTo} />}
    </GoToContext>
  )
}
