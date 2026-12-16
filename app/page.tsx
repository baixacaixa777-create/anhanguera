import PORTAL_HTML from '@/app/portal-html';

export const dynamic = 'force-dynamic'

export default function IndexPage() {
  return (
    <html
      dangerouslySetInnerHTML={{ __html: PORTAL_HTML }}
      lang="pt-BR"
    />
  )
}