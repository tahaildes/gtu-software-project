// src/pages/CampusExchange.tsx
import React from "react";
import {
  Laptop,
  BookOpen,
  Armchair,
  Shirt,
  Gamepad2,
  MoreHorizontal,
  Eye,
  Heart,
  Grid3x3,
  List,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

export default function CampusExchange() {
  const categories = [
    { icon: Laptop, label: "Elektronik" },
    { icon: BookOpen, label: "Kitaplar" },
    { icon: Armchair, label: "Mobilya" },
    { icon: Shirt, label: "Kıyafet" },
    { icon: Gamepad2, label: "Spor" },
    { icon: MoreHorizontal, label: "Diğer" },
  ];

  const donationItems = [
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuC9acodC2SKlPYC8SFlP-Sk--Arq71V_GTe4TZ_Ro3yetk8ws1U_fDkT-ziBSBrBBNibG3nxJ2vJaLign7UUAvxRJjzR2_joJjjl8rpS7TrmSl7ImJoeVI1zVCsfVqXrDUnaoNUYvpqDAdSIfZ_CE_OwPEdN1rX3MUT3qkuBelRGhmq1ahNNXuRm7P6lfEfzqmsR6cU1jdRvkiqb0YYQ5LN1KiLleBkSEBUxnQvJyhlyAUvENtovJdaZxdQDr4U4XL8oh018tpA5TxS",
      title: "Kışlık Mont",
      loc: "Main Campus",
    },
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuC7z0yPtnlQMYZnRWxBJ6VqiAaNHvEWUnMK8lee0BGNMrIarV7eev7v4RjHVpHnOD1rC2-4NZMkTnH-pCBEVmWuMRGwJi2wAy8WEDwwhS6NRbtAOpVtpMlrGy3ikfLMq-blFEYEEZI1s87O3QGi0juEP5OewPvG5ZTFQuPUknB0M1A_1UDUosnEt7vRhyyUQEt0bMA-UOifbZeds5LFKd5B22h4w-Y1zeuQZdLJKAvsHohvIxl9C0kf1AQ9M0zWBKEu-dOs9eODUsLI",
      title: "Ders Notları",
      loc: "Engineering Bld.",
    },
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCTbUhPaWQLYX2x3EL9PHVGDuzcQh42_3S3fKuJkXrFJtK-dEohxWIuEfNfO6YUMYZIHBdwEyHZXR9ygSqpV5WdFMGTUkkV2o-h2MN5LvxWSqpRUqpfp4r-bondbc6vavrj4dU3OQAXn9vezQuA4qfP3lURxeFcryJYYONTyc81dRd5cYsJRnfH8lspv5wae0tqGKtl7MTrn1jf5LKc_rKFZLRbPeekLukZoWDi8WJIdj4SGNe20IyLCutqsLkjoezVVFAK2DQ0zO_T",
      title: "Sırt Çantası",
      loc: "Library",
    },
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCTbUhPaWQLYX2x3EL9PHVGDuzcQh42_3S3fKuJkXrFJtK-dEohxWIuEfNfO6YUMYZIHBdwEyHZXR9ygSqpV5WdFMGTUkkV2o-h2MN5LvxWSqpRUqpfp4r-bondbc6vavrj4dU3OQAXn9vezQuA4qfP3lURxeFcryJYYONTyc81dRd5cYsJRnfH8lspv5wae0tqGKtl7MTrn1jf5LKc_rKFZLRbPeekLukZoWDi8WJIdj4SGNe20IyLCutqsLkjoezVVFAK2DQ0zO_T",
      title: "Masa Lambası",
      loc: "Dormitory A",
    },
  ];

  const listings = [
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuC7z0yPtnlQMYZnRWxBJ6VqiAaNHvEWUnMK8lee0BGNMrIarV7eev7v4RjHVpHnOD1rC2-4NZMkTnH-pCBEVmWuMRGwJi2wAy8WEDwwhS6NRbtAOpVtpMlrGy3ikfLMq-blFEYEEZI1s87O3QGi0juEP5OewPvG5ZTFQuPUknB0M1A_1UDUosnEt7vRhyyUQEt0bMA-UOifbZeds5LFKd5B22h4w-Y1zeuQZdLJKAvsHohvIxl9C0kf1AQ9M0zWBKEu-dOs9eODUsLI",
      badge: "For Sale",
      badgeColor: "bg-[#558f9e]",
      title: "Calculus Textbook",
      price: "$50",
      priceColor: "text-[#558f9e]",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuBEMWFWrAoEAjbROFYpVEyTJIAUvqxjmuC6lDMiPJDtWC_Yca-16S1i1y5RcXjSWpcQ3uIdX-XqQG836nlSumAwSKvTbF-XjZomemf4d96LVW8n3N7i3x4P4gV5BrCjH0wlHI2cjiYRFxcPxxFEcb3zO1_pA7VOnqTn2GoCUzqX1yK0u6bNBqEHIRKqWqV-5DJUSsNYW4wdKnT0bliUqKmE9pVtJN70aRNmvo-vX4q4K5zaFDRNZv40UkO-UNComAdEFOvbpBwXkQZm",
      user: "Ethan Carter",
      loc: "Science Bld.",
      time: "2d ago",
    },
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuC9acodC2SKlPYC8SFlP-Sk--Arq71V_GTe4TZ_Ro3yetk8ws1U_fDkT-ziBSBrBBNibG3nxJ2vJaLign7UUAvxRJjzR2_joJjjl8rpS7TrmSl7ImJoeVI1zVCsfVqXrDUnaoNUYvpqDAdSIfZ_CE_OwPEdN1rX3MUT3qkuBelRGhmq1ahNNXuRm7P6lfEfzqmsR6cU1jdRvkiqb0YYQ5LN1KiLleBkSEBUxnQvJyhlyAUvENtovJdaZxdQDr4U4XL8oh018tpA5TxS",
      badge: "Donation",
      badgeColor: "bg-[#469088]",
      title: "Designer Jacket",
      price: "Donation",
      priceColor: "text-[#469088]",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuB5dmTXWCFbLCIUrtrREkaZNYAsXakXHgdBWp91dtguoRMc-i2W0ZkXTSfdpTJLfVXiNHoAQU9USOU1gOMPuT2bClStIySkjQEzPqgzhsH8gUvEcvybA5oSX2Ba1uv7-2hF1JC_WyfQI_cE4JmQT3o-qIwK4X1CfUwGZjUUGZXPKjI3-g9vwyk30-sTrj3DHma3H0zCGZFlc0imFmpao_1SObNk-tIYXCCngM7HqOV4OQIcgwyXzzyZ6hoMMyWWSZNE_UYtYpARV0s8",
      user: "Olivia Bennett",
      loc: "Art Faculty",
      time: "5d ago",
    },
    {
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDeteN6lXOF_eljSkgjUpvGjB_UMYTYOPSKRp4EmibSdSt11MNmSglIuMWrO3vrJIyAMep1tOTLRG0N59zCmQ-iVEbBqfDaPsOLpO03oKs2q9--FosTENazY-iF5j3GYyWvK91f0n0Vn1FXZAUip0X7YT2J1mFFPIqcj5wd6HRCGnnnTm9QusXtOtJvVZu1bYuU0XOqFFSe0SZgWlQdQmWklVr0bMxYH8Dkp8pv1TjznAAI0zP9nDUztbIGtEMzcUDCdp6I8fMEr3dg",
      badge: "Auction",
      badgeColor: "bg-purple-500",
      title: "Vintage Camera",
      price: "$150",
      priceColor: "text-purple-500",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuBJJkyxxizHqPJud2u_vJkRZ7UlRS6PaBAuTxanebhwHxhFbgICWe3WJHMDlIfVFqNhlYqA_y8n10IRzzStWn7eEi_2N1hWtLdS4NyuCka9VjzxVBVgKC8CbZM6lwfFj6aRrkbzMfllW3vb9jJCGywRyvyz26BDkzlZVqeOvJ1_WN0dFMuL85DUcZU-Lj0_pl9o6PBopZLBIiJirBsXgNh5DC3_qxwRxzi1Ymykmsbygeg0uKglr8NVZAB8Ir8adaZOYJey1RbE02Mz",
      user: "Admin",
      loc: "Main Campus",
      time: "1w ago",
    },
  ];

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden bg-[#f9f9f9] dark:bg-[#101922] font-sans text-gray-800 dark:text-gray-200">
      <div className="flex h-full grow flex-col">
        <Header />

        <main className="grid grid-cols-12 gap-8 p-8">
          <Sidebar categories={categories} donationItems={donationItems} />

          {/* Main Content */}
          <div className="col-span-9 space-y-6">
            {/* Hero Banner */}
            <div
              className="relative flex min-h-[300px] flex-col items-start justify-end rounded-xl bg-cover bg-center p-8"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0.5) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuAln1YmPA9PPauu5g-9CYoFoE-vKuiyspovPNp5Iv4BkzBQcaSvlqfSpxlsPMr2yVvdhT-8nByOrljBuNAqBK3-Z3qQ37tQupzbMvHKo1gMvaumQMYJbOvAbmnygYr_NW1mtFKuE3gDWLcnLYbVCzl1YMpH-RsYGqu7kLL0MFlhfY2rA04PxOL8Z-TSAbYtDXsWIFrHZmvK8F9ftrzPqlSp9GcWmKgHwiLgPVVJ4i1p9cuODykCa7NDKsw703geO4Emro9ACe02LNiA")',
              }}
            >
              <div className="space-y-2 text-white">
                <h1 className="text-3xl font-black">Yeni Dönem Kampanyası</h1>
                <p className="text-base font-normal max-w-md">
                  Eski kitaplarını sat, yenilerine yer aç!
                </p>
              </div>
              <div className="mt-6 flex gap-3">
                <button className="bg-[#558f9e] text-white text-sm font-bold rounded-lg h-12 px-6 transition-colors hover:bg-[#558f9e]/90">
                  Post Ad
                </button>
                <button className="bg-[#469088] text-white text-sm font-bold rounded-lg h-12 px-6 transition-colors hover:bg-[#469088]/90">
                  Donate
                </button>
                <button className="bg-[#f9f9f9] dark:bg-[#101922] text-gray-900 dark:text-white text-sm font-bold rounded-lg h-12 px-6 transition-colors hover:bg-[#e0e1c6] dark:hover:bg-gray-800">
                  Browse Auctions
                </button>
              </div>
            </div>

            {/* Dayanışma Köşesi */}
            <div className="bg-[#b2c89d]/20 dark:bg-green-900/20 p-6 rounded-xl">
              <h2 className="text-xl font-bold text-[#469088] dark:text-green-300 mb-4">
                Dayanışma Köşesi
              </h2>
              <div className="grid grid-cols-4 gap-4">
                {donationItems.map((item, i) => (
                  <div key={i} className="group">
                    <div
                      className="relative w-full aspect-square rounded-lg bg-cover bg-center overflow-hidden"
                      style={{ backgroundImage: `url("${item.img}")` }}
                    >
                      <div className="absolute top-2 left-2 px-2 py-1 text-xs font-bold text-white uppercase bg-[#469088] rounded">
                        Free
                      </div>
                    </div>
                    <div className="mt-2">
                      <p className="font-medium text-gray-800 dark:text-gray-200">
                        {item.title}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {item.loc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sort and View Options */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Sort by:
                </span>
                <select className="text-sm font-bold rounded-lg border-transparent bg-[#e0e1c6]/50 dark:bg-gray-800 focus:ring-0 focus:border-[#558f9e] py-1.5 pl-3 pr-8">
                  <option>Newest</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Popular</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-lg text-white dark:text-gray-200 bg-[#558f9e]">
                  <Grid3x3 size={20} />
                </button>
                <button className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-[#e0e1c6] dark:hover:bg-gray-800">
                  <List size={20} />
                </button>
              </div>
            </div>

            {/* Listings Grid */}
            <div className="grid grid-cols-3 gap-6">
              {listings.map((item, i) => (
                <div
                  key={i}
                  className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden border border-[#e0e1c6] dark:border-gray-700"
                >
                  <div
                    className="relative w-full aspect-square bg-cover bg-center"
                    style={{ backgroundImage: `url("${item.img}")` }}
                  >
                    <div
                      className={`absolute top-2 left-2 px-2 py-1 text-xs font-bold text-white uppercase ${item.badgeColor} rounded`}
                    >
                      {item.badge}
                    </div>
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button className="p-2 rounded-full bg-white/20 text-white backdrop-blur-sm">
                        <Eye size={20} />
                      </button>
                    </div>
                    <button className="absolute top-2 right-2 p-1.5 rounded-full bg-white/20 text-white backdrop-blur-sm">
                      <Heart size={18} />
                    </button>
                  </div>
                  <div className="p-4">
                    <p className="font-medium text-gray-800 dark:text-gray-200">
                      {item.title}
                    </p>
                    <p className={`text-lg font-bold ${item.priceColor}`}>
                      {item.price}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <div
                        className="w-6 h-6 rounded-full bg-cover bg-center"
                        style={{ backgroundImage: `url("${item.avatar}")` }}
                      ></div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {item.user}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                      <span>{item.loc}</span>
                      <span>•</span>
                      <span>{item.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-center p-4">
              <nav className="flex items-center space-x-1">
                <a
                  className="flex size-9 items-center justify-center rounded-full text-gray-500 dark:text-gray-400 hover:bg-[#e0e1c6] dark:hover:bg-gray-800"
                  href="#"
                >
                  <ChevronLeft size={16} />
                </a>
                <a
                  className="flex size-9 items-center justify-center rounded-full text-sm font-bold bg-[#558f9e] text-white"
                  href="#"
                >
                  1
                </a>
                <a
                  className="flex size-9 items-center justify-center rounded-full text-sm text-gray-600 dark:text-gray-300 hover:bg-[#e0e1c6] dark:hover:bg-gray-800"
                  href="#"
                >
                  2
                </a>
                <a
                  className="flex size-9 items-center justify-center rounded-full text-sm text-gray-600 dark:text-gray-300 hover:bg-[#e0e1c6] dark:hover:bg-gray-800"
                  href="#"
                >
                  3
                </a>
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  ...
                </span>
                <a
                  className="flex size-9 items-center justify-center rounded-full text-sm text-gray-600 dark:text-gray-300 hover:bg-[#e0e1c6] dark:hover:bg-gray-800"
                  href="#"
                >
                  12
                </a>
                <a
                  className="flex size-9 items-center justify-center rounded-full text-gray-500 dark:text-gray-400 hover:bg-[#e0e1c6] dark:hover:bg-gray-800"
                  href="#"
                >
                  <ChevronRight size={16} />
                </a>
              </nav>
            </div>
          </div>
        </main>

        <footer className="border-t border-[#e0e1c6] dark:border-gray-700 mt-auto py-6 px-10 bg-white dark:bg-gray-900">
          <div className="grid grid-cols-2 gap-8 text-center">
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                1,452
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Toplam aktif ilan sayısı
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                3,281
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Toplam kayıtlı kullanıcı sayısı
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
