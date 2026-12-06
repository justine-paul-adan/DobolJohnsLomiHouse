
import { Outlet } from "react-router-dom";

import TellerSidebar from "../pages/teller/TellerSidebar.jsx";
import TellerHeader from "../pages/teller/TellerHeader.jsx";

function TellerLayout() {
  return (
    <div className="teller-layout">
      <TellerSidebar />

      <div className="teller-main">
        <TellerHeader />

        <main className="teller-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default TellerLayout;
