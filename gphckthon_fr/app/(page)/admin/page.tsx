import { DashboardLayout } from "../../../components/index";
import { dashboardAdminItems } from "../../../lib/constant";

const adminPage = () => {
    return (
        <DashboardLayout dashboardItems={dashboardAdminItems}>
            <h1>Admin Page</h1>
        </DashboardLayout>
    )
}

export default adminPage
