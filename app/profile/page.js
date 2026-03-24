"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  MapPinIcon,
  ChevronDownIcon,
  CheckCircleIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  QuestionMarkCircleIcon,
  ShieldCheckIcon,
  BanknotesIcon,
  WalletIcon,
} from "@heroicons/react/24/outline";

import BottomNavbar from "@/components/BottomNavbar";
import Image from "next/image";
import { useState, useEffect } from "react";

export default function ProfilePage() {
  const [user, setUser] = useState("");

  const fetchUser = async () => {
    const user = localStorage.getItem("phone");
    const response = await fetch("/api/getUsers?phone=" + user);
    const data = await response.json();
    setUser(data.data[0]);
    console.log(data);
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Top Navigation */}
      <div className="px-4 py-3">
        <Link href="/dashboard" className="text-white">
          <ArrowLeftIcon className="w-6 h-6" />
        </Link>
      </div>

      {/* User Profile Card */}
      <div className="px-4 md:mb-6 mb-2">
        <div className="relative  bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500  rounded-2xl p-6 overflow-hidden">
          {/* Left Side - Shield Icon with Lines */}
          <div className="flex items-center space-x-4">
            <div className="relative  border-black">
              <Image
                src="/sattaymji.png"
                alt="shield"
                width={100}
                height={100}
                className="w-28 h-30"
              />
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white mb-1">
                {user?.username}
              </h1>
              <p className="text-white opacity-90">{user?.phone}</p>
            </div>

            {/* Edit Button */}
            {/* <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <svg
                className="w-5 h-5 text-black"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
            </button> */}
          </div>
        </div>
      </div>

      {/* Location Selector */}
      {/* <div className="px-4 mb-6 mt-6">
        <button className="w-full bg-[#6C6583] border border-white rounded-xl py-3 px-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <MapPinIcon className="w-5 h-5 text-white" />
            <span className="text-white font-medium">Haryana</span>
          </div>
          <ChevronDownIcon className="w-5 h-5 text-white" />
        </button>
      </div> */}

      {/* For Kyc Section */}
      {/* <div className="px-4 mb-6">
        <h2 className="text-white  text-xl font-semibold mb-3">For Kyc</h2>
        <div className="bg-[#6C6583] border border-white rounded-xl p-4 space-y-3">
          <Link href="/Kyc/bank" className="flex items-center justify-between py-2">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center">
                <BanknotesIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-white">Bank Detail</span>
            </div>
          </Link>
          
          <Link href="/Kyc/paytm" className="flex items-center justify-between py-2">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <span className="text-white">Paytm Number</span>
            </div>
            <CheckCircleIcon className="w-5 h-5 text-green-500" />
          </Link>
          
          <Link href="/Kyc/gpay" className="flex items-center justify-between py-2">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">G</span>
              </div>
              <span className="text-white">Google Pay Number</span>
            </div>
          </Link>
          
          <Link href="/Kyc/phonepe" className="flex items-center justify-between py-2">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <span className="text-white">Phonepe Number</span>
            </div>
          </Link>
        </div>
      </div> */}

      <div className="px-4 mb-6 mt-10">
        <div className="space-y-3">
          {/* Transaction History */}
          <Link
            href="/transaction"
            className="w-full bg-black border border-white rounded-xl py-3 px-4 flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <WalletIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-white">Transaction History</span>
            </div>
            <ArrowRightIcon className="w-5 h-5 text-white" />
          </Link>

          {/* Refer & Earn */}
          {/* <Link
            href="/refer"
            className="w-full bg-black border border-white rounded-xl py-3 px-4 flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <UserGroupIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-white">Refer & Earn</span>
            </div>
            <ArrowRightIcon className="w-5 h-5 text-white" />
          </Link> */}

          {/* Game Rules */}
          <Link
            href="/rules"
            className="w-full bg-black border border-white rounded-xl py-3 px-4 flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
                <ClipboardDocumentListIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-white">Game Rules</span>
            </div>
            <ArrowRightIcon className="w-5 h-5 text-white" />
          </Link>

          {/* For App Section */}
          <div className="space-y-3">
            {/* Support */}
            <Link
              href="/support"
              className="w-full bg-black border border-white rounded-xl py-3 px-4 flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center">
                  <QuestionMarkCircleIcon className="w-5 h-5 text-white" />
                </div>
                <span className="text-white">Support</span>
              </div>
              <ArrowRightIcon className="w-5 h-5 text-white" />
            </Link>
          </div>

          <div className="space-y-3 mb-10">
            {/* Privacy Policy */}
            <Link
              href="/terms"
              className="w-full bg-black border border-white rounded-xl py-3 px-4 flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center">
                  <ShieldCheckIcon className="w-5 h-5 text-white" />
                </div>
                <span className="text-white">Privacy Policy</span>
              </div>
              <ArrowRightIcon className="w-5 h-5 text-white" />
            </Link>

            {/* Change Password */}
            <Link
              href="/changePassword"
              className="w-full bg-black border border-white rounded-xl py-3 px-4 flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center">
                  <MapPinIcon className="w-5 h-5 text-white" />
                </div>
                <span className="text-white">Change Password</span>
              </div>
              <ArrowRightIcon className="w-5 h-5 text-white" />
            </Link>

            <div className="space-y-3">
              {/* Signout */}
              <Link
                href="/"
                className="w-full bg-black border border-white rounded-xl py-3 px-4 flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="white"
                      className="size-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75"
                      />
                    </svg>
                  </div>
                  <span className="text-white">Logout</span>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-white" />
              </Link>
              
            </div>
          </div>
        </div>
      </div>

      <div className="md:pb-20 pb-10"></div>

      {/* Bottom Navigation */}
      <BottomNavbar />
    </div>
  );
}
