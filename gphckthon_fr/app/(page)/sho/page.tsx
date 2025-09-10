import { DashboardLayout } from "../../../components/index";
import { dashboardShoItems } from "../../../lib/constant";

const shoPage = () => {
    return (
        <DashboardLayout dashboardItems={dashboardShoItems} >
            <h1>Sho Page</h1>
        </DashboardLayout>
    )
}

export default shoPage
