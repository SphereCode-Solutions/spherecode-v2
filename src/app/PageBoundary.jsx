import { Component, Suspense } from 'react'
import { PageSkeleton } from '@/components/layout/PageSkeleton'

/* Wraps the page: the skeleton while its code arrives, and the offline
   skeleton if that code cannot be fetched (no connection, page not saved
   yet). Coming back online loads the page. */
export class PageBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() { return { failed: true } }

  componentDidMount() { window.addEventListener('online', this.retry) }
  componentWillUnmount() { window.removeEventListener('online', this.retry) }

  retry = () => { if (this.state.failed) window.location.reload() }

  render() {
    if (this.state.failed) return <PageSkeleton offline onRetry={this.retry} />
    return <Suspense fallback={<PageSkeleton />}>{this.props.children}</Suspense>
  }
}
