import { Link } from 'react-router-dom'
import Icon from '../components/Icon.tsx'

export default function NotFound({ what = 'page' }: { what?: string }) {
  return (
    <section className="page">
      <div className="empty-state">
        <div className="empty-icon">
          <Icon name="search" size={32} />
        </div>
        <p className="empty-title">This {what} doesn't exist</p>
        <p className="empty-text">It may have been deleted.</p>
        <Link to="/journal" className="btn btn-outlined">
          Back to journal
        </Link>
      </div>
    </section>
  )
}
