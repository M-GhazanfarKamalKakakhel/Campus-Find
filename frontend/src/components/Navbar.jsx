function Navbar({ user, onLogin, onRegister, onLogout }) {
  return (
    <nav className="navbar">
      <div className="logo">
        <h2>CampusFind</h2>
      </div>

      <div className="nav-links">
        <a href="/">Home</a>
        <a href="/lost-items">Lost Items</a>
        <a href="/found-items">Found Items</a>
      </div>

      <div className="nav-buttons">
        {user ? (
          <>
            <span className="welcome-user">Hi, {user.name}</span>
            <button className="login-btn" onClick={onLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <button className="login-btn" onClick={onLogin}>
              Login
            </button>

            <button className="register-btn" onClick={onRegister}>
              Register
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
