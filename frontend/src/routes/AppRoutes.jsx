import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AdminLayout from '../components/layout/AdminLayout';
import CustomerLayout from '../components/layout/CustomerLayout';
import Login from '../pages/auth/Login';

// Admin pages
import AdminDashboard from '../pages/admin/Dashboard';
import CustomerList from '../pages/admin/customers/CustomerList';
import CustomerForm from '../pages/admin/customers/CustomerForm';
import CustomerDetails from '../pages/admin/customers/CustomerDetails';
import EnquiryList from '../pages/admin/enquiries/EnquiryList';
import EnquiryForm from '../pages/admin/enquiries/EnquiryForm';
import EnquiryDetails from '../pages/admin/enquiries/EnquiryDetails';
import ProjectList from '../pages/admin/projects/ProjectList';
import ProjectForm from '../pages/admin/projects/ProjectForm';
import AdminProjectDetails from '../pages/admin/projects/ProjectDetails';
import AdminDesignList from '../pages/admin/designs/DesignList';
import DesignForm from '../pages/admin/designs/DesignForm';
import AdminDesignDetails from '../pages/admin/designs/DesignDetails';
import AdminChangeRequestList from '../pages/admin/changeRequests/ChangeRequestList';
import AdminChangeRequestDetails from '../pages/admin/changeRequests/ChangeRequestDetails';
import AdminQuotationList from '../pages/admin/quotations/QuotationList';
import QuotationForm from '../pages/admin/quotations/QuotationForm';
import AdminQuotationDetails from '../pages/admin/quotations/QuotationDetails';
import MaterialList from '../pages/admin/materials/MaterialList';
import MaterialForm from '../pages/admin/materials/MaterialForm';
import AssignMaterials from '../pages/admin/materials/AssignMaterials';
import ExpenseList from '../pages/admin/expenses/ExpenseList';
import ExpenseForm from '../pages/admin/expenses/ExpenseForm';
import ExpenseReports from '../pages/admin/expenses/ExpenseReports';
import AdminInvoiceList from '../pages/admin/payments/InvoiceList';
import InvoiceForm from '../pages/admin/payments/InvoiceForm';
import AdminInvoiceDetails from '../pages/admin/payments/InvoiceDetails';
import PaymentForm from '../pages/admin/payments/PaymentForm';
import ProgressList from '../pages/admin/progress/ProgressList';
import ProgressForm from '../pages/admin/progress/ProgressForm';
import HandoverList from '../pages/admin/handover/HandoverList';
import ChecklistForm from '../pages/admin/handover/ChecklistForm';
import HandoverDetails from '../pages/admin/handover/HandoverDetails';

// Customer pages
import CustomerDashboard from '../pages/customer/Dashboard';
import Profile from '../pages/customer/profile/Profile';
import EditProfile from '../pages/customer/profile/EditProfile';
import ChangePassword from '../pages/customer/profile/ChangePassword';
import MyRequirements from '../pages/customer/requirements/MyRequirements';
import MyProjects from '../pages/customer/projects/MyProjects';
import CustomerProjectDetails from '../pages/customer/projects/ProjectDetails';
import CustomerDesignList from '../pages/customer/designs/DesignList';
import CustomerDesignDetails from '../pages/customer/designs/DesignDetails';
import CustomerChangeRequestList from '../pages/customer/changeRequests/ChangeRequestList';
import ChangeRequestForm from '../pages/customer/changeRequests/ChangeRequestForm';
import CustomerChangeRequestDetails from '../pages/customer/changeRequests/ChangeRequestDetails';
import CustomerQuotationList from '../pages/customer/quotations/QuotationList';
import CustomerQuotationDetails from '../pages/customer/quotations/QuotationDetails';
import ProjectMaterials from '../pages/customer/materials/ProjectMaterials';
import CustomerInvoiceList from '../pages/customer/payments/InvoiceList';
import CustomerInvoiceDetails from '../pages/customer/payments/InvoiceDetails';
import ProgressTimeline from '../pages/customer/progress/ProgressTimeline';
import Handover from '../pages/customer/handover/Handover';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="customers" element={<CustomerList />} />
          <Route path="customers/new" element={<CustomerForm />} />
          <Route path="customers/:id" element={<CustomerDetails />} />
          <Route path="customers/:id/edit" element={<CustomerForm />} />
          <Route path="enquiries" element={<EnquiryList />} />
          <Route path="enquiries/new" element={<EnquiryForm />} />
          <Route path="enquiries/:id" element={<EnquiryDetails />} />
          <Route path="enquiries/:id/edit" element={<EnquiryForm />} />
          <Route path="projects" element={<ProjectList />} />
          <Route path="projects/new" element={<ProjectForm />} />
          <Route path="projects/:id" element={<AdminProjectDetails />} />
          <Route path="projects/:id/edit" element={<ProjectForm />} />
          <Route path="designs" element={<AdminDesignList />} />
          <Route path="designs/new" element={<DesignForm />} />
          <Route path="designs/:id" element={<AdminDesignDetails />} />
          <Route path="designs/:id/edit" element={<DesignForm />} />
          <Route path="change-requests" element={<AdminChangeRequestList />} />
          <Route path="change-requests/:id" element={<AdminChangeRequestDetails />} />
          <Route path="quotations" element={<AdminQuotationList />} />
          <Route path="quotations/new" element={<QuotationForm />} />
          <Route path="quotations/:id" element={<AdminQuotationDetails />} />
          <Route path="quotations/:id/edit" element={<QuotationForm />} />
          <Route path="materials" element={<MaterialList />} />
          <Route path="materials/new" element={<MaterialForm />} />
          <Route path="materials/assign" element={<AssignMaterials />} />
          <Route path="materials/:id/edit" element={<MaterialForm />} />
          <Route path="expenses" element={<ExpenseList />} />
          <Route path="expenses/new" element={<ExpenseForm />} />
          <Route path="expenses/reports" element={<ExpenseReports />} />
          <Route path="expenses/:id/edit" element={<ExpenseForm />} />
          <Route path="payments" element={<AdminInvoiceList />} />
          <Route path="payments/new" element={<InvoiceForm />} />
          <Route path="payments/:id" element={<AdminInvoiceDetails />} />
          <Route path="payments/:id/pay" element={<PaymentForm />} />
          <Route path="progress" element={<ProgressList />} />
          <Route path="progress/new" element={<ProgressForm />} />
          <Route path="progress/:id/edit" element={<ProgressForm />} />
          <Route path="handover" element={<HandoverList />} />
          <Route path="handover/new" element={<ChecklistForm />} />
          <Route path="handover/:id" element={<HandoverDetails />} />
          <Route path="handover/:id/edit" element={<ChecklistForm />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="customer" />}>
        <Route path="/customer" element={<CustomerLayout />}>
          <Route index element={<CustomerDashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="profile/edit" element={<EditProfile />} />
          <Route path="profile/password" element={<ChangePassword />} />
          <Route path="requirements" element={<MyRequirements />} />
          <Route path="projects" element={<MyProjects />} />
          <Route path="projects/:id" element={<CustomerProjectDetails />} />
          <Route path="designs" element={<CustomerDesignList />} />
          <Route path="designs/:id" element={<CustomerDesignDetails />} />
          <Route path="change-requests" element={<CustomerChangeRequestList />} />
          <Route path="change-requests/new" element={<ChangeRequestForm />} />
          <Route path="change-requests/:id" element={<CustomerChangeRequestDetails />} />
          <Route path="change-requests/:id/edit" element={<ChangeRequestForm />} />
          <Route path="quotations" element={<CustomerQuotationList />} />
          <Route path="quotations/:id" element={<CustomerQuotationDetails />} />
          <Route path="materials" element={<ProjectMaterials />} />
          <Route path="payments" element={<CustomerInvoiceList />} />
          <Route path="payments/:id" element={<CustomerInvoiceDetails />} />
          <Route path="progress" element={<ProgressTimeline />} />
          <Route path="handover" element={<Handover />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}