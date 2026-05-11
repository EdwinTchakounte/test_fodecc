import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./components/Layout";
import CampaignsList from "./pages/CampaignsList";
import CampaignDetail from "./pages/CampaignDetail";
import Producers from "./pages/Producers";
import Sources from "./pages/Sources";
import Parametres from "./pages/Parametres";
import { StoreProvider } from "./store";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <CampaignsList /> },
      { path: "campagne", element: <CampaignDetail /> },
      { path: "sources", element: <Sources /> },
      { path: "parametres", element: <Parametres /> },
      { path: "producteurs", element: <Producers /> },
    ],
  },
]);

export default function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  );
}
