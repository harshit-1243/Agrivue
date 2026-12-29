import React, { useState } from 'react';

export default function ImpactSection() {
  const [activeTab, setActiveTab] = useState('farmers');



  const lenses = {
    "farmers": {
      "id": "farmers",
      "title": "For farmers and their families",
      "subtitle": "Fewer pump hours, fewer night walks, earlier warnings",
      "tag": "On the farm",
      "highlights": [
        {
          "title": "21% less water",
          "subtitle": "Wheat, black soil, against six 10 cm floodings",
          "description": "Same field and same recorded weather, with only the timing and amount changed. Across five real winters at Wardha the saving was 18% to 39%. Expected yield was 98%, against 99% with the usual habit.",
          "badge": "Simulated",
          "badgeColor": "bg-amber-100 text-amber-900 border-amber-300"
        },
        {
          "title": "Protects the harvest when a farmer under-waters",
          "subtitle": "Against five 7.5 cm floodings",
          "description": "This habit gave wheat too little water in the same five winters. AgriVue used 27% more water and lifted expected yield from 83% to 98%. With drip it did that with 16% less water.",
          "badge": "Simulated",
          "badgeColor": "bg-amber-100 text-amber-900 border-amber-300"
        },
        {
          "title": "Pump time in daylight",
          "subtitle": "Whenever the feeder has a day supply",
          "description": "The plan picks the calmest, coolest part of the supply hours and warns when the only supply is at night.",
          "badge": "Working in the app",
          "badgeColor": "bg-emerald-100 text-emerald-900 border-emerald-300"
        },
        {
          "title": "Leaf problems named early",
          "subtitle": "62% right on field photos, 95% on clean ones",
          "description": "Covers 3 maize and 9 tomato problems. The right answer is in its top three for 90% of field photos, and it says so when it is not sure.",
          "badge": "Tested",
          "badgeColor": "bg-emerald-100 text-emerald-900 border-emerald-300"
        }
      ]
    },
    "discoms": {
      "id": "discoms",
      "title": "For electricity companies",
      "subtitle": "The same supply hours, a flatter load",
      "tag": "On the feeder",
      "highlights": [
        {
          "title": "27% lower peak",
          "subtitle": "60 pumps, all taking part, 20% shorter runs",
          "description": "Peak load falls from 228 kW to 167 kW. With 60 in 100 farmers taking part it falls by 19%, and with 30 in 100 by 8%.",
          "badge": "Simulated",
          "badgeColor": "bg-amber-100 text-amber-900 border-amber-300"
        },
        {
          "title": "60 motors down to 8",
          "subtitle": "Most starts in any 15 minutes",
          "description": "Spreading the starts avoids the surge when every auto-starter switches on together.",
          "badge": "Simulated",
          "badgeColor": "bg-amber-100 text-amber-900 border-amber-300"
        },
        {
          "title": "Less free power wasted",
          "subtitle": "About 153 units saved per hectare of wheat, 18 m well",
          "description": "Farm power up to 7.5 HP is free in Maharashtra, so this saving goes to the state and the grid, not to the farmer’s bill.",
          "badge": "Simulated",
          "badgeColor": "bg-amber-100 text-amber-900 border-amber-300"
        },
        {
          "title": "Fits daytime solar feeders",
          "subtitle": "Built for MSKVY supply hours",
          "description": "On a solar feeder the start times can follow the sun, so more pumping runs on local solar.",
          "badge": "Simulated",
          "badgeColor": "bg-amber-100 text-amber-900 border-amber-300"
        }
      ]
    },
    "ecology": {
      "id": "ecology",
      "title": "For groundwater and climate",
      "subtitle": "Water left in the well for the next farmer",
      "tag": "In the village",
      "highlights": [
        {
          "title": "12.5 lakh litres a hectare",
          "subtitle": "Left in the ground each wheat season",
          "description": "The difference between 600 mm and 475 mm of pumping, for a farmer who floods heavily. Middle result of five real winters.",
          "badge": "Simulated",
          "badgeColor": "bg-amber-100 text-amber-900 border-amber-300"
        },
        {
          "title": "Fertiliser stays at the roots",
          "subtitle": "Less water draining past them",
          "description": "Water beyond what the soil can hold carries nitrogen down with it. The plan stops at what the root zone can store.",
          "badge": "By design",
          "badgeColor": "bg-sky-100 text-sky-900 border-sky-300"
        },
        {
          "title": "No new hardware",
          "subtitle": "Only a phone",
          "description": "No sensors, no drones and no meter to install, so nothing extra to make, power or throw away.",
          "badge": "By design",
          "badgeColor": "bg-sky-100 text-sky-900 border-sky-300"
        },
        {
          "title": "Next: a real trial",
          "subtitle": "One district, one season",
          "description": "Pump hours and yield measured on real fields will replace these simulated numbers.",
          "badge": "Planned",
          "badgeColor": "bg-purple-100 text-purple-900 border-purple-300"
        }
      ]
    }
  };

  const comparisons = [
    {
      "factor": "When to water",
      "before": "By habit, or when the surface looks dry",
      "after": "When the roots have used up their easy water"
    },
    {
      "factor": "How long to pump",
      "before": "Until the field is full, or the power goes",
      "after": "A set number of hours, split into daily parts"
    },
    {
      "factor": "Rain on the way",
      "before": "Pump first, then it rains",
      "after": "Holds back when enough rain is likely"
    },
    {
      "factor": "Pump starts",
      "before": "Every motor in the village at once",
      "after": "A turn for each pump"
    },
    {
      "factor": "Sick leaves",
      "before": "Noticed when the field turns yellow",
      "after": "One leaf photo a week"
    },
    {
      "factor": "After harvest",
      "before": "Sell the same day, at any price",
      "after": "Compare with the cost of waiting"
    }
  ];

  return (
    <section 
      id="impact" 
      className="relative w-full bg-black text-[#FCF2DF] pt-6 sm:pt-8 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-12 overflow-hidden border-t-4 border-stone-900"
    >
      {/* Background Pixel Grid Pattern (Clean White Grids on Black) */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.22) 1px, transparent 1px)`,
          backgroundSize: '32px 32px'
        }}
      />

      <div className="relative max-w-7xl mx-auto flex flex-col items-start w-full">

        {/* 1. SECTION BADGE */}
        <div className="pixel-box-stepped max-w-fit mb-4">
          <div className="pixel-box-inner bg-[#FCF2DF] px-4 py-1 flex items-center justify-center">
            <span className="font-neris font-bold text-xs sm:text-sm text-stone-900 tracking-wider uppercase select-none">
              What our tests show
            </span>
          </div>
        </div>

        {/* 2. SECTION TITLE */}
        <h2 className="font-neris font-black text-4xl sm:text-5xl md:text-6xl text-[#FCF2DF] text-left tracking-tight leading-tight">
          Impact
        </h2>

        {/* 3. PARAGRAPH: White boundary with rounded edges pixelated, end-to-end proper passage */}
        <div className="relative z-10 w-full mt-6 mb-10 pixel-box-white-stepped">
          <div className="pixel-box-inner !bg-black p-6 sm:p-8 md:p-10 text-left" style={{ backgroundColor: '#000000' }}>
            <p className="font-neris text-base sm:text-lg md:text-xl text-stone-100 leading-relaxed font-normal text-left">
              <strong className="text-white font-bold">Small decisions add up.</strong>{' '}
              In our season test, a farmer who floods wheat heavily saves about{' '}
              <span className="text-sky-400 font-bold">12.5 lakh litres</span> of water and{' '}
              <span className="text-sky-400 font-bold">153 units</span> of electricity on every hectare. On{' '}
              <span className="text-sky-400 font-bold">1 lakh hectares</span> like that, it would come to about{' '}
              <span className="text-sky-400 font-bold">15 GWh</span> a season. Timely sowing protects yields that can drop by up to{' '}
              <span className="text-sky-400 font-bold">51 kg per hectare</span> for every day of delay, and early pest detection catches problems before they spread across the field. After harvest, smarter storage and selling help farmers hold on to more of the{' '}
              <span className="text-sky-400 font-bold">₹1.53 lakh crore</span> India loses to post-harvest losses every year.
            </p>
          </div>
        </div>

        {/* 5. THREE-LENS IMPACT TABS */}
        <div className="w-full mt-14">
          
          {/* Tab Navigation Buttons */}
          <div className="flex flex-wrap items-center justify-start gap-2 sm:gap-3 mb-6">
            {[
              { id: 'farmers', label: 'For farmers', icon: 'logos/bar-chart.png' },
              { id: 'discoms', label: 'For electricity companies', icon: 'logos/lightning.png' },
              { id: 'ecology', label: 'For groundwater', icon: 'logos/water-drop.png' },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`font-neris font-black text-xs sm:text-sm px-4 py-2.5 rounded-lg border-2 transition-all cursor-pointer flex items-center gap-2 select-none ${
                    isActive
                      ? 'bg-[#fbc33c] text-stone-950 border-[#121c15] shadow-sm'
                      : 'bg-[#18281d] text-stone-300 border-[#25422e] hover:bg-[#203627]'
                  }`}
                >
                  <img 
                    src={tab.icon} 
                    alt={tab.label} 
                    className="w-4 h-4 object-contain"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Lens Detail Box */}
          <div className="pixel-box-stepped w-full">
            <div className="pixel-box-inner bg-[#FCF2DF] p-6 sm:p-8 text-stone-900 border-2 border-[#121c15]">
              
              {/* Lens Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b-2 border-[#121c15]">
                <div>
                  <span className="font-neris font-black text-xs text-emerald-900 uppercase tracking-wider block mb-1">
                    {lenses[activeTab].tag}
                  </span>
                  <h3 className="font-neris font-black text-xl sm:text-2xl text-stone-950">
                    {lenses[activeTab].title}
                  </h3>
                  <p className="font-neris text-xs sm:text-sm text-stone-700 font-medium mt-0.5">
                    {lenses[activeTab].subtitle}
                  </p>
                </div>
                <span className="self-start sm:self-center font-neris font-black text-xs bg-[#1b7a43] text-white px-3 py-1 rounded-md border border-[#12532d] shadow-xs shrink-0">
                  Not yet field tested
                </span>
              </div>

              {/* 4 Cards Grid for Active Lens */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lenses[activeTab].highlights.map((item, idx) => (
                  <div 
                    key={idx}
                    className="p-4 bg-[#f5e9d2] rounded-lg border-2 border-[#121c15] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h4 className="font-neris font-black text-base text-stone-950">
                          {item.title}
                        </h4>
                        <span className={`text-[10px] font-neris font-black px-2 py-0.5 rounded border shrink-0 ${item.badgeColor}`}>
                          {item.badge}
                        </span>
                      </div>
                      <span className="font-neris font-bold text-xs text-emerald-950 block mb-2">
                        {item.subtitle}
                      </span>
                      <p className="font-neris text-xs text-stone-800 font-medium leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>

        {/* 6. BEFORE VS. AFTER COMPARISON TABLE */}
        <div className="w-full mt-14">
          <div className="text-left mb-6">
            <span className="font-neris font-black text-xs text-emerald-400 uppercase tracking-widest block">
              Side by side
            </span>
            <h3 className="font-neris font-black text-2xl sm:text-3xl text-[#FCF2DF] mt-1">
              Usual habit and AgriVue
            </h3>
          </div>

          <div className="pixel-box-stepped w-full">
            <div className="pixel-box-inner bg-[#FCF2DF] p-4 sm:p-6 text-stone-900 overflow-x-auto border-2 border-[#121c15]">
              <table className="w-full text-left border-collapse min-w-[580px]">
                <thead>
                  <tr className="border-b-2 border-[#121c15]">
                    <th className="font-neris font-black text-xs sm:text-sm text-stone-900 pb-3 uppercase tracking-wide w-1/4">
                      Decision
                    </th>
                    <th className="font-neris font-black text-xs sm:text-sm text-rose-900 pb-3 uppercase tracking-wide w-3/8">
                      Usual habit
                    </th>
                    <th className="font-neris font-black text-xs sm:text-sm text-emerald-950 pb-3 uppercase tracking-wide w-3/8">
                      With AgriVue
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dfd0b2] text-xs font-neris">
                  {comparisons.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#f2e2c4] transition-colors">
                      <td className="py-3 font-bold text-stone-950 pr-3">
                        {row.factor}
                      </td>
                      <td className="py-3 text-stone-700 font-medium pr-3">
                        <span className="inline-block w-2 h-2 rounded-full bg-rose-500 mr-2" />
                        {row.before}
                      </td>
                      <td className="py-3 text-emerald-950 font-bold">
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-600 mr-2" />
                        {row.after}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
