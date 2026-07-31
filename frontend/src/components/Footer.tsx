import { apiUrl } from '../lib/api'

const GITHUB_URL = 'https://github.com/bobbychan-cmpt/final-project-group-15'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <span>CrowdSurf </span>
        <div className="footer-links">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={apiUrl('/api-docs')} target="_blank" rel="noopener noreferrer">
            API Docs
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
