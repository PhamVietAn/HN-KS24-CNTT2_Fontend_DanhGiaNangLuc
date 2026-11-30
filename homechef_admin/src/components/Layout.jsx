import { Link, Outlet } from 'react-router-dom';

export default function Layout() {
    return (
        <>
            <header className="app-header">
                <Link to="/products" className="app-brand">HomeChef Admin</Link>
            </header>
            <main className="container"><Outlet /></main>
        </>
    );
}
