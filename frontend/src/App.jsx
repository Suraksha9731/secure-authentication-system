import { useEffect, useState } from "react";

function App() {
  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);

  // =========================
  // PASSWORD VALIDATION
  // =========================

  const isStrongPassword = (password) => {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password)
    );
  };

  // =========================
  // CHECK TOKEN WHEN APP STARTS
  // =========================

  useEffect(() => {
    const verifyToken = async () => {
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        setCheckingAuth(false);
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/profile",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${savedToken}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          localStorage.removeItem("token");
          setToken(null);
          setUser(null);
          setMessage(
            "Session expired. Please login again."
          );
        } else {
          setToken(savedToken);
          setUser(data.user);
        }
      } catch (error) {
        setMessage("Cannot connect to the backend.");
      } finally {
        setCheckingAuth(false);
      }
    };

    verifyToken();
  }, []);

  // =========================
  // REGISTER
  // =========================

  const handleRegister = async (e) => {
    e.preventDefault();

    setMessage("");

    // Check password strength
    if (!isStrongPassword(password)) {
      setMessage(
        "Password must be at least 8 characters and contain uppercase, lowercase, and a number."
      );
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      setMessage(
        "Registration successful! Please login."
      );

      setName("");
      setEmail("");
      setPassword("");

      setIsLogin(true);
    } catch (error) {
      setMessage("Cannot connect to the backend.");
    }
  };

  // =========================
  // LOGIN
  // =========================

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      localStorage.setItem("token", data.token);

      setToken(data.token);
      setUser(data.user);

      setEmail("");
      setPassword("");

      setMessage("Login successful!");
    } catch (error) {
      setMessage("Cannot connect to the backend.");
    }
  };

  // =========================
  // GET PROTECTED PROFILE
  // =========================

  const getProfile = async () => {
    const savedToken = localStorage.getItem("token");

    if (!savedToken) {
      setToken(null);
      setUser(null);
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/profile",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
        setMessage(
          "Session expired. Please login again."
        );
        return;
      }

      setUser(data.user);
      setMessage(data.message);
    } catch (error) {
      setMessage("Cannot connect to the backend.");
    }
  };

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    localStorage.removeItem("token");

    setToken(null);
    setUser(null);

    setMessage("Logged out successfully.");

    setName("");
    setEmail("");
    setPassword("");
  };

  // =========================
  // CHECKING AUTHENTICATION
  // =========================

  if (checkingAuth) {
    return (
      <div className="container">
        <div className="card">
          <h1>Secure Authentication</h1>

          <p className="message">
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  // =========================
  // DASHBOARD
  // =========================

  if (token && user) {
    return (
      <div className="container">
        <div className="card">
          <h1>Secure Dashboard</h1>

          <p className="subtitle">
            JWT Authentication System
          </p>

          <div className="profile">
            <h2>Welcome, {user.name} 👋</h2>

            <p>
              <strong>Email:</strong> {user.email}
            </p>

            <p>
              <strong>User ID:</strong>{" "}
              {user._id || user.id}
            </p>
          </div>

          <button onClick={getProfile}>
            Get Protected Profile
          </button>

          <button
            className="logout"
            onClick={handleLogout}
          >
            Logout
          </button>

          {message && (
            <p className="message">{message}</p>
          )}
        </div>
      </div>
    );
  }

  // =========================
  // LOGIN / REGISTER PAGE
  // =========================

  return (
    <div className="container">
      <div className="card">
        <h1>Secure Authentication</h1>

        <p className="subtitle">
          {isLogin
            ? "Login to your account"
            : "Create a new account"}
        </p>

        {isLogin ? (
          // =========================
          // LOGIN FORM
          // =========================

          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />

            <div className="passwordContainer">
              <input
                type={
                  showPassword ? "text" : "password"
                }
                placeholder="Password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
              />

              <button
                type="button"
                className="showPasswordButton"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <button type="submit">
              Login
            </button>
          </form>
        ) : (
          // =========================
          // REGISTER FORM
          // =========================

          <form onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              required
            />

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />

            <div className="passwordContainer">
              <input
                type={
                  showPassword ? "text" : "password"
                }
                placeholder="Password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
              />

              <button
                type="button"
                className="showPasswordButton"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <div className="passwordRules">
              <p>Password must contain:</p>

              <p
                className={
                  password.length >= 8
                    ? "valid"
                    : "invalid"
                }
              >
                {password.length >= 8 ? "✓" : "✗"} At
                least 8 characters
              </p>

              <p
                className={
                  /[A-Z]/.test(password)
                    ? "valid"
                    : "invalid"
                }
              >
                {/[A-Z]/.test(password)
                  ? "✓"
                  : "✗"}{" "}
                One uppercase letter
              </p>

              <p
                className={
                  /[a-z]/.test(password)
                    ? "valid"
                    : "invalid"
                }
              >
                {/[a-z]/.test(password)
                  ? "✓"
                  : "✗"}{" "}
                One lowercase letter
              </p>

              <p
                className={
                  /[0-9]/.test(password)
                    ? "valid"
                    : "invalid"
                }
              >
                {/[0-9]/.test(password)
                  ? "✓"
                  : "✗"}{" "}
                One number
              </p>
            </div>

            <button type="submit">
              Register
            </button>
          </form>
        )}

        {message && (
          <p className="message">{message}</p>
        )}

        <div className="switch">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            className="switchButton"
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
              setPassword("");
              setShowPassword(false);
            }}
          >
            {isLogin ? "Register" : "Login"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;