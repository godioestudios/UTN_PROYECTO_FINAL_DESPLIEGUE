import { useNavigate } from 'react-router'
import WorkspaceList from '../../Components/WorkspaceList/WorkspaceList'
import { logout } from '../../services/authService'
import './HomeScreen.css'

function HomeScreeen() {
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <main className='home-screen'>
      <section className='home-card' aria-labelledby='home-title'>
        <button type='button' className='home-logout' onClick={handleLogout}>
          Cerrar sesión
        </button>
        <img
          className='home-logo'
          alt='Slack'
          height='26'
          title='Slack'
          src='https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg'
        />
        <header className='home-header'>
          <h1 id='home-title' className='home-title'>Bienvenido a Slack</h1>
          <p className='home-subtitle'>Elegí un espacio de trabajo para continuar.</p>
        </header>
        <div className='home-workspaces'>
          <h2 className='home-workspaces-title'>Mis espacios de trabajo</h2>
          <WorkspaceList/>
        </div>
      </section>
    </main>
  )
}

export default HomeScreeen
