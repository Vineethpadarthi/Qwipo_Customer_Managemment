import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import CustomerForm from './pages/CustomerForm';
import Addresses from './pages/Addresses';
import AddressForm from './pages/AddressForm';
import MultipleAddresses from './pages/MultipleAddresses';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/new" element={<CustomerForm />} />
        <Route path="/customers/:id" element={<CustomerDetail />} />
        <Route path="/customers/:id/edit" element={<CustomerForm />} />
        <Route path="/addresses" element={<Addresses />} />
        <Route path="/addresses/new" element={<AddressForm />} />
        <Route path="/addresses/:id/edit" element={<AddressForm />} />
        <Route path="/multiple-addresses" element={<MultipleAddresses />} />
      </Routes>
    </Layout>
  );
}

export default App;
