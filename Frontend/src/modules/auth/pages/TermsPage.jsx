import React, { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { FileText, Shield, Receipt, Truck, X } from "lucide-react"
import api from "@food/api"
import { API_ENDPOINTS } from "@food/api/config"
import InfoLayout from "../../LandingPage/site/InfoLayout"

const DEFAULT_TERMS_CONTENT = `
<h1>Terms of Service</h1>
<p>Last Updated: June 12, 2026</p>

<h3>1. Acceptance of Terms</h3>
<p>By downloading, installing, or using the Gogo mobile application or website (collectively, the "Services"), you agree to be bound by these Terms of Service. If you do not agree, please do not access or use the Services.</p>

<h3>2. Description of Services</h3>
<p>Gogo provides a unified platform connecting users with third-party service providers, including ride-hailing drivers and food delivery partners. Gogo acts as a technology platform and does not itself provide transportation or food preparation services.</p>

<h3>3. User Accounts</h3>
<p>To use our Services, you must register using your phone number and confirm via a 4-digit verification code (OTP). You agree to provide accurate, current, and complete information during the registration process and keep your account details secure.</p>

<h3>4. Payments and Billing</h3>
<p>Fares and food orders are calculated based on distance, demand, and standard tariffs. You can pay digitally via UPI, card, net banking, or cash. All payments are securely encrypted. Refund eligibility is governed by our Refund Policy.</p>

<h3>5. User Conduct and Restrictions</h3>
<p>You agree not to use the Services for any illegal activities, harassment, or unauthorized access. Gogo reserves the right to terminate accounts that violate community safety guidelines or engage in fraudulent actions.</p>

<h3>6. Limitation of Liability</h3>
<p>Gogo is not liable for direct, indirect, incidental, or consequential damages resulting from your use of the Services or interactions with third-party providers.</p>
`

export default function TermsPage({ defaultTab = "terms" }) {
  const navigate = useNavigate()
  const location = useLocation()
  const queryParams = new URLSearchParams(location.search)
  const role = queryParams.get("role") // e.g., 'restaurant' or 'delivery'
  const tabParam = queryParams.get("tab")

  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(tabParam || defaultTab)
  const [pageContent, setPageContent] = useState("")
  const [pageTitle, setPageTitle] = useState("Terms & Conditions")

  useEffect(() => {
    const currentTabParam = new URLSearchParams(location.search).get("tab")
    if (currentTabParam && currentTabParam !== activeTab) {
      setActiveTab(currentTabParam)
    }
  }, [location.search])

  // Legal menu items
  const menuItems = [
    { id: "terms", label: "Terms of Service", icon: FileText, endpoint: "/food/pages/terms" },
    { id: "privacy", label: "Privacy Policy", icon: Shield, endpoint: "/food/pages/privacy" },
    { id: "refund", label: "Refund Policy", icon: Receipt, endpoint: "/food/pages/refund" },
    { id: "shipping", label: "Shipping Policy", icon: Truck, endpoint: "/food/pages/shipping" },
    { id: "cancellation", label: "Cancellation Policy", icon: X, endpoint: "/food/pages/cancellation" }
  ]

  useEffect(() => {
    fetchContent(activeTab)
  }, [activeTab])

  const fetchContent = async (tabId) => {
    try {
      setLoading(true)
      const currentItem = menuItems.find(item => item.id === tabId)
      if (!currentItem) return

      let fetchEndpoint = currentItem.endpoint;
      // Append _role to endpoint if a specific role is provided (e.g., terms_restaurant)
      if (role && (tabId === 'terms' || tabId === 'privacy')) {
          fetchEndpoint += `_${role}`;
      }

      const response = await api.get(fetchEndpoint)
      if (response.data?.success && response.data?.data?.content) {
        setPageTitle(response.data.data.title || currentItem.label)
        setPageContent(response.data.data.content)
      } else {
        // Fallback content if empty or endpoint failed
        setPageTitle(currentItem.label)
        setPageContent(getFallbackContent(tabId))
      }
    } catch (error) {
      console.warn(`Failed to fetch legal page for tab: ${tabId}. Using fallback content.`, error)
      const currentItem = menuItems.find(item => item.id === tabId)
      setPageTitle(currentItem?.label || "Legal Document")
      setPageContent(getFallbackContent(tabId))
    } finally {
      setLoading(false)
    }
  }

  const getFallbackContent = (tabId) => {
    switch (tabId) {
      case "privacy":
        return `
          <h1>Privacy Policy</h1>
          <p>Last Updated: June 12, 2026</p>
          <h3>1. Information We Collect</h3>
          <p>We collect your phone number, name, device information, and real-time location data (GPS) to provide services, connect you with drivers, and track food deliveries.</p>
          <h3>2. How We Use Your Data</h3>
          <p>We use your information to facilitate rides, deliver meals, secure accounts, prevent fraud, and send service updates. We do not sell your personal data to advertisers.</p>
          <h3>3. Sharing of Information</h3>
          <p>Your name and phone number are shared with drivers/delivery partners solely for matching and completing orders. We may disclose data if required by law or to protect user safety.</p>
        `
      case "refund":
        return `
          <h1>Refund Policy</h1>
          <p>Last Updated: June 12, 2026</p>
          <h3>1. Refund Eligibility</h3>
          <p>Refunds are processed for cancelled rides (if cancelled prior to driver arrival) and food orders that could not be completed. Failed transactions are automatically reversed by your payment bank.</p>
          <h3>2. Processing Timeline</h3>
          <p>UPI and digital wallet refunds reflect instantly. Credit/Debit card refunds reflect in your account within 3 to 5 business days depending on bank processing schedules.</p>
        `
      case "shipping":
        return `
          <h1>Shipping Policy</h1>
          <p>Last Updated: June 12, 2026</p>
          <h3>1. Delivery Areas and Fees</h3>
          <p>We deliver food and pick up rides within designated zone boundaries. Delivery fee values depend on distance and order total, displayed transparently at checkout.</p>
          <h3>2. Estimated Time of Arrival (ETA)</h3>
          <p>ETAs are dynamic calculations based on preparation time, distance, and road traffic. Delays due to weather or traffic will be notified in-app.</p>
        `
      case "cancellation":
        return `
          <h1>Cancellation Policy</h1>
          <p>Last Updated: June 12, 2026</p>
          <h3>1. Ride Cancellations</h3>
          <p>You may cancel your ride free of charge within 2 minutes of booking. A nominal fee is charged if cancelled after the driver has reached your pickup location.</p>
          <h3>2. Food Order Cancellations</h3>
          <p>Food orders can only be cancelled before the restaurant accepts the order. Once the kitchen starts food preparation, cancellations are not eligible for a refund.</p>
        `
      case "terms":
      default:
        return DEFAULT_TERMS_CONTENT
    }
  }

  const current = menuItems.find((item) => item.id === activeTab) || menuItems[0]

  const tabs = (
    <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8">
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveTab(item.id)
              navigate(`?tab=${item.id}${role ? `&role=${role}` : ""}`, { replace: true })
            }}
            className={`shrink-0 rounded-full px-5 py-2.5 text-[14px] font-bold transition-all ${activeTab === item.id ? "bg-slate-900 text-white shadow" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <InfoLayout
      path={activeTab === "privacy" ? "/privacy" : "/terms"}
      eyebrow="Legal"
      title={pageTitle || current.label}
      subtitle="The rules and policies that apply when you use Gogo."
      icon={current.icon}
      service={{ terms: "food", privacy: "shop", refund: "quick", shipping: "taxi", cancellation: "taxi" }[activeTab] || "food"}
      crumbs={[current.label]}
      html={pageContent}
      loading={loading}
      before={tabs}
      contactHeading="Questions about this policy?"
    />
  )
}
