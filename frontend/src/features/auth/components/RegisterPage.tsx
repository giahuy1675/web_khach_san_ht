import AuthPageFrame from "./AuthPageFrame";
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <AuthPageFrame variant="registration">
      <RegisterForm />
    </AuthPageFrame>
  );
}
