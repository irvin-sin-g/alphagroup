// Generated from frontendirvin by scripts/sync-navigation.mjs.
import {
    Menu,
} from "lucide-react";

import {
    useState,
} from "react";

import {
    Outlet,
} from "react-router-dom";

import Sidebar
    from "./Sidebar";

function Layout() {

    const [
        menuAbierto,
        setMenuAbierto,
    ] = useState(false);

    return (

        <div className="app-shell">

            <Sidebar
                open={
                    menuAbierto
                }
                onClose={() =>
                    setMenuAbierto(
                        false
                    )
                }
            />

            <div className="app-main">

                <header className="mobile-header">

                    <button
                        type="button"
                        aria-label="Abrir el menú"
                        aria-expanded={menuAbierto}
                        className="menu-button"
                        onClick={() =>
                            setMenuAbierto(
                                true
                            )
                        }
                    >

                        <Menu
                            size={22}
                        />

                    </button>

                    <strong>
                        ALPHA GROUP
                    </strong>

                </header>

                <main className="contenido">

                    <Outlet />

                </main>

            </div>

        </div>
    );
}

export default Layout;
