import Layout from "@/Layout";
import DashboardHome from "@/pages/User/DashboardHome";
import DocAnalyzer from "@/pages/User/DocAnalyzer";
import AiAssistant from "@/pages/User/AiAssistant";
import Home from "@/pages/User/Home";
import UpgradePlan from "@/pages/User/UpgradePlan";
import Setting from "@/pages/Setting/Setting";
import DashboardContact from "@/pages/DashboardContact";
import { Route } from "react-router-dom";

const SuperAdminRoutes = () => (
  <Route element={<Layout />}>
    <Route path="/superDashboard" element={<DashboardHome />} />
    <Route path="/docAnalyzer" element={<DocAnalyzer />} />
    <Route path="/aiAssistant" element={<AiAssistant />} />
    <Route path="/voiceStudio" element={<Home />} />
    <Route path="/contactUs" element={<DashboardContact />} />
    <Route path="/upgrade" element={<UpgradePlan />} />
    <Route path="/setting" element={<Setting />} />
  </Route>
);

export default SuperAdminRoutes;
