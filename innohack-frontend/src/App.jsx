import { MotionConfig } from "motion/react";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppRoutes />
    </MotionConfig>
  );
}