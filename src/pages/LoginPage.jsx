import { useFormik } from "formik";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import * as Yup from "yup";
import { loginUser } from "../services/authService";
import { setAuth } from "../services/authStorage";
import { getApiErrorMessage } from "../services/errorMessage";

function LoginPage() {
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: Yup.object({
      email: Yup.string().email("Invalid email").required("Email is required"),
      password: Yup.string().min(6, "Min 6 chars").required("Password is required"),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const data = await loginUser(values);
        setAuth(data);
        toast.success("Login successful");
        navigate("/dashboard");
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Login failed"));
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-brand">
          <p className="auth-brand__tag">Meeting Scheduler</p>
          <h1>Plan, join, and collaborate from one dashboard.</h1>
          <p>Secure meeting links, participant tracking, and quick calendar integrations for your team.</p>
        </div>

        <form onSubmit={formik.handleSubmit} className="auth-card">
          <h2>Sign in</h2>
          <p className="auth-card__subtitle">Welcome back. Continue to your meetings.</p>

          <label className="auth-field">
            <span>Email</span>
            <input className="form-field" name="email" type="email" placeholder="you@example.com" onChange={formik.handleChange} value={formik.values.email} />
            <small>{formik.touched.email && formik.errors.email ? formik.errors.email : " "}</small>
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input className="form-field" name="password" type="password" placeholder="Enter password" onChange={formik.handleChange} value={formik.values.password} />
            <small>{formik.touched.password && formik.errors.password ? formik.errors.password : " "}</small>
          </label>

          <button className="btn btn-primary auth-submit" type="submit" disabled={formik.isSubmitting}>
            {formik.isSubmitting ? "Signing in..." : "Sign In"}
          </button>
          <p className="auth-switch">
            No account? <Link to="/register">Create one</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
