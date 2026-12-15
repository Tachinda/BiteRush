
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="app">

      <header className="header">
        <h2>BiteRush</h2>

        <nav>
          <Link to="/">Home</Link>
          <a href="#">About</a>
          <a href="#">Contact</a>
        </nav>
      </header>

      <main className="main">
        <h1>Welcome to BiteRush</h1>

        <p>
          Your favourite meals, delivered to your doorstep.
        </p>

        <div className="portals">

          <div className="portal">
            <h3>Customer</h3>
            <p>Discover restaurants and order your favourite meals.</p>
            <Link to="/customer">Continue</Link>
          </div>

          <div className="portal">
            <h3>Restaurant</h3>
            <p>Manage your restaurant, meals and customer orders.</p>
            <Link to="/restaurant">Continue</Link>
          </div>

          <div className="portal">
            <h3>Driver</h3>
            <p>Manage deliveries and track your earnings.</p>
            <Link to="/driver">Continue</Link>
          </div>

          <div className="portal">
            <h3>Admin</h3>
            <p>Manage and monitor the entire platform.</p>
            <Link to="/admin">Continue</Link>
          </div>

        </div>
      </main>

    </div>
  );
}

export default Home;
