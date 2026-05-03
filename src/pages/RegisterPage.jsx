import { useFormik } from "formik";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import * as Yup from "yup";
import { registerUser } from "../services/authService";
import { setAuth } from "../services/authStorage";
import { getApiErrorMessage } from "../services/errorMessage";

function RegisterPage() {
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { name: "", email: "", password: "" },
    validationSchema: Yup.object({
      name: Yup.string().min(2, "Min 2 chars").required("Name is required"),
      email: Yup.string().email("Invalid email").required("Email is required"),
      password: Yup.string().min(6, "Min 6 chars").required("Password is required"),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const data = await registerUser(values);
        setAuth(data);
        toast.success("Registration successful");
        navigate("/dashboard");
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Registration failed"));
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
          <h1>Start scheduling smarter team meetings today.</h1>
          <p>Create your account to manage meetings, share join codes, and jump into video rooms instantly.</p>
        </div>

        <form onSubmit={formik.handleSubmit} className="auth-card">
          <h2>Create account</h2>
          <p className="auth-card__subtitle">Set up your profile in less than a minute.</p>

          <label className="auth-field">
            <span>Name</span>
            <input className="form-field" name="name" placeholder="Your name" onChange={formik.handleChange} value={formik.values.name} />
            <small>{formik.touched.name && formik.errors.name ? formik.errors.name : " "}</small>
          </label>

          <label className="auth-field">
            <span>Email</span>
            <input className="form-field" name="email" type="email" placeholder="you@example.com" onChange={formik.handleChange} value={formik.values.email} />
            <small>{formik.touched.email && formik.errors.email ? formik.errors.email : " "}</small>
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input className="form-field" name="password" type="password" placeholder="At least 6 characters" onChange={formik.handleChange} value={formik.values.password} />
            <small>{formik.touched.password && formik.errors.password ? formik.errors.password : " "}</small>
          </label>

          <button className="btn btn-primary auth-submit" type="submit" disabled={formik.isSubmitting}>
            {formik.isSubmitting ? "Creating account..." : "Sign Up"}
          </button>
          <p className="auth-switch">
            Have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default RegisterPage;
