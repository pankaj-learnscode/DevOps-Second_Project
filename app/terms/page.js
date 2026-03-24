'use client';
 
import { useState, useEffect } from 'react';

import { ChevronLeftIcon } from '@heroicons/react/24/outline';
export default function TermsAndConditions() {

 const [privacyPolicy , setprivacyPolicy] = useState();

 const fetchPrivacyPolicy = async ()  => {
  const response  = await fetch('/api/support')
  const data = await response.json();
  setprivacyPolicy(data.policy)
 }

 useEffect(() =>{
  fetchPrivacyPolicy()
 })

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 bg-transparent">
        <button 
          onClick={() => window.history.back()}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
        >
          <ChevronLeftIcon className="w-6 h-6 text-black" />
        </button>
        
        <div className="flex-1"></div> {/* Spacer for centering */}
      </div>

      {/* Main Content */}
      <div className="px-4 pb-20">
        {/* Main Title */}
        <h1 className="text-black text-2xl font-bold text-center mb-6">
          Terms & Conditions
        </h1>

        {/* Welcome Section */}
        <div className="mb-6">
          <h2 className="text-black text-lg font-semibold mb-3">
            Welcome to Sattaji 99!
          </h2>
          <div className="space-y-3 text-black text-sm leading-relaxed">
            <p>
              {privacyPolicy?.policy}
            </p>
          </div>
        </div>

        {/* <div className="mb-6">
          <div className="text-black text-sm leading-relaxed">
            <p>
              The following terminology applies to these Terms and Conditions, Privacy Statement and Disclaimer Notice and all Agreements: "Client", "You" and "Your" refers to you, as the user of the application. "The Company", "Ourselves", "We", "Our" and "Us", refers to our Company. "Party", "Parties", or "Us", refers to both the Client and ourselves. All terms refer to the offer, acceptance and consideration of payment necessary to undertake the process of our assistance to the Client in the most appropriate manner for the express purpose of meeting the Client's needs in respect of provision of the Company's stated services, in accordance with and subject to, prevailing law of India. Any use of the above terminology or other words in the singular, plural, capitalization and/or he/she or they, are taken as interchangeable and therefore as referring to same.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-black text-lg font-semibold mb-3">
            License
          </h2>
          <div className="text-black text-sm leading-relaxed">
            <p>
              Unless otherwise stated, Insta Gaming and/or its licensors own the intellectual property rights for all material on Sattaji 99. All intellectual property rights are reserved. You may access this from Sattaji 99 for your own personal use subjected to restrictions set in these terms and conditions.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-black text-lg font-semibold mb-3">
            You must not:
          </h2>
          <div className="space-y-2 text-black text-sm leading-relaxed">
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Republish material from Sattaji 99</li>
              <li>Sell, rent, or sub-license material from Sattaji 99</li>
              <li>Reproduce, duplicate or copy material from Sattaji 99</li>
              <li>Redistribute content from Sattaji 99</li>
            </ul>
            <p className="mt-3">
              This Agreement shall begin on the date hereof.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-black text-lg font-semibold mb-3">
            User Responsibilities
          </h2>
          <div className="text-black text-sm leading-relaxed">
            <p>
              As a user of Sattaji 99, you are responsible for maintaining the confidentiality of your account information and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.
            </p>
          </div>
        </div>

        <div className="mb-6">
              <h2 className="text-black text-lg font-semibold mb-3">
            Gaming Rules
          </h2>
          <div className="text-black text-sm leading-relaxed">
            <p>
              All games on Sattaji 99 are subject to specific rules and regulations. Users must comply with these rules to maintain fair play and ensure a positive gaming experience for all participants.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-black text-lg font-semibold mb-3">
            Payment Terms
          </h2>
          <div className="text-black text-sm leading-relaxed">
            <p>
              All payments made through Sattaji 99 are subject to our payment terms and conditions. Users must ensure they have sufficient funds and authorization for any transactions made on the platform.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-black text-lg font-semibold mb-3">
            Privacy & Data Protection
          </h2>
          <div className="text-black text-sm leading-relaxed">
            <p>
              Your privacy is important to us. We collect, use, and protect your personal information in accordance with our Privacy Policy. By using Sattaji 99, you consent to our data practices as described in our Privacy Policy.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-black text-lg font-semibold mb-3">
            Termination
          </h2>
          <div className="text-black text-sm leading-relaxed">
            <p>
              We may terminate or suspend your account and bar access to Sattaji 99 immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever and without limitation, including but not limited to a breach of the Terms.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-black text-lg font-semibold mb-3">
            Changes to Terms
          </h2>
          <div className="text-black text-sm leading-relaxed">
            <p>
              We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material, we will try to provide at least 30 days notice prior to any new terms taking effect.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-black text-lg font-semibold mb-3">
            Contact Information
          </h2>
          <div className="text-black text-sm leading-relaxed">
            <p>
              If you have any questions about these Terms and Conditions, please contact us at support@sattaji99.com or visit our website at www.sattaji99.com.
            </p>
          </div>
        </div> */}

      </div>
    </div>
  );
} 