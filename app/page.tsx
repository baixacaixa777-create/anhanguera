import fs from 'fs'
import path from 'path'

export const dynamic = 'force-dynamic'

export default function IndexPage() {
  const htmlPath = path.join(process.cwd(), 'public', 'Portal do Aluno - Portal.html')
  const html = fs.readFileSync(htmlPath, 'utf-8')

  return (
    <html
      dangerouslySetInnerHTML={{ __html: html }}
      lang="pt-BR"
    />
  )
}