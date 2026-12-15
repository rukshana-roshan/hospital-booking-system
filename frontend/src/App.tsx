import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Protected } from './components/Protected'
import { Spinner } from './components/ui'
import Home from './pages/Home'

const About = lazy(() => import('./pages/About'))
const Services = lazy(() => import('./pages/Services'))
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'))
const Doctors = lazy(() => import('./pages/Doctors'))
const DoctorProfile = lazy(() => import('./pages/DoctorProfile'))
const Book = lazy(() => import('./pages/Book'))
const Facilities = lazy(() => import('./pages/Facilities'))
const Articles = lazy(() => import('./pages/Articles'))
const ArticleDetail = lazy(() => import('./pages/ArticleDetail'))
const Contact = lazy(() => import('./pages/Contact'))
const Faq = lazy(() => import('./pages/Faq'))
const Emergency = lazy(() => import('./pages/Emergency'))
const Register = lazy(() => import('./pages/Register'))
const Login = lazy(() => import('./pages/Login'))
const PatientDashboard = lazy(() => import('./pages/PatientDashboard'))
const DoctorDashboard = lazy(() => import('./pages/DoctorDashboard'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const Privacy = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Privacy })))
const Terms = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Terms })))
const NotFound = lazy(() => import('./pages/NotFound'))
const Pay = lazy(() => import('./pages/Pay'))
const Receipt = lazy(() => import('./pages/Receipt'))

export default function App() {
  return (
    <Suspense fallback={<div className="container"><Spinner /></div>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:slug" element={<ServiceDetail />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="doctors/:slug" element={<DoctorProfile />} />
          <Route path="book" element={<Book />} />
          <Route path="pay/:reference" element={<Pay />} />
          <Route path="payment/result" element={<Pay />} />
          <Route path="receipt/:reference" element={<Receipt />} />
          <Route path="facilities" element={<Facilities />} />
          <Route path="articles" element={<Articles />} />
          <Route path="articles/:slug" element={<ArticleDetail />} />
          <Route path="contact" element={<Contact />} />
          <Route path="faq" element={<Faq />} />
          <Route path="emergency" element={<Emergency />} />
          <Route path="register" element={<Register />} />
          <Route path="login" element={<Login />} />
          <Route path="dashboard" element={<Protected roles={['PATIENT']}><PatientDashboard /></Protected>} />
          <Route path="doctor" element={<Protected roles={['DOCTOR']}><DoctorDashboard /></Protected>} />
          <Route path="admin" element={<Protected roles={['ADMIN', 'RECEPTIONIST']}><AdminDashboard /></Protected>} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
