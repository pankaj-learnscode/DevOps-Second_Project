"use client"
import React, { useMemo, useState, useEffect } from 'react'
import { useParams } from "next/navigation";

const JodiHaruf = () => {
  const [activeTab, setActiveTab] = useState('JODI')
  const [selectedNumber, setSelectedNumber] = useState(null) // Single selected number
  const [selectedAmount, setSelectedAmount] = useState('') // Amount for the selected number
  const [harufBets, setHarufBets] = useState({})
  const [showModal, setShowModal] = useState(false)
  const [modalAmount, setModalAmount] = useState('')
  const [showGameInfo, setShowGameInfo] = useState(false)
  const [selectedRound, setSelectedRound] = useState(null)
  const [selectedRoundTime, setSelectedRoundTime] = useState('')
  const [placingBet, setPlacingBet] = useState(false)
  const [betMessage, setBetMessage] = useState('')
  const [userDetails , setuserDetails] = useState('')

  const { id } = useParams();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(()=>{
    if(!id){
      return;
    }

    const fetchGame = async() =>{
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`/api/games/${id}`)
        const data = await response.json();
        
        if (data.success) {
          setGame(data.game);
        } else {
          setError(data.error || 'Failed to fetch game');
        }
      } catch (err) {
        setError('Failed to fetch game data');
        console.error('Error fetching game:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchGame();

  },[id]);

  // Set default to latest available time when game is loaded
  useEffect(() => {
    if (game?.roundSettings) {
      const now = new Date();
  
      // Collect all rounds (flatten roundSettings)
      let allRounds = game.roundSettings.flatMap(rs => rs?.rounds || []);
  
      // Filter to only future rounds and sort by end time ascending
      const validRounds = allRounds
        .filter(round => {
          const [hours, minutes] = round.endTime.split(":").map(Number);
          const endTime = new Date();
          endTime.setHours(hours, minutes, 0, 0);
          return endTime >= now;
        })
        .sort((a, b) => {
          const [aHours, aMinutes] = a.endTime.split(":").map(Number);
          const [bHours, bMinutes] = b.endTime.split(":").map(Number);
  
          const aEnd = new Date().setHours(aHours, aMinutes, 0, 0);
          const bEnd = new Date().setHours(bHours, bMinutes, 0, 0);
  
          return aEnd - bEnd; // soonest round first
        });
  
      if (validRounds.length > 0) {
        const nextRound = validRounds[0];
  
        // Keep 24h in state for logic
        setSelectedRoundTime(nextRound.startTime);
        setSelectedRound(nextRound);
      }
    }
  }, [game]);

  // Handle clicking outside dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showGameInfo && !event.target.closest('.game-info-dropdown')) {
        setShowGameInfo(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showGameInfo]);


  const handleNumberClick = (number) => {
    setSelectedNumber(number)
    setModalAmount(selectedAmount || '')
    setShowModal(true)
  }

  const handleModalSubmit = () => {
    if (modalAmount && parseInt(modalAmount) > 0) {
      setSelectedAmount(modalAmount)
    } else {
      // Clear selection if amount is empty or 0
      setSelectedNumber(null)
      setSelectedAmount('')
    }
    setShowModal(false)
    setModalAmount('')
  }

  const handleModalCancel = () => {
    setShowModal(false)
    setModalAmount('')
  }

  const handlePlaceBet = async () => {
    // Check if user is logged in
    const user = JSON.parse(localStorage.getItem('user'));
    const phone = localStorage.getItem('phone');

    const res = await fetch(`/api/getUsers?phone=${phone}`);
    const data = await res.json();

    if (!data || data.length === 0) {
      setBetMessage("User not found");
      return;
    }
    const userdata = data.data[0];
    setuserDetails(userdata.wallet);
    console.log("User Details => " , userdata) ; 

    if(userdata.wallet < 0 || userdata.wallet < selectedAmount){
      alert('Insufficient balance');
      return;
    }

    if (!user) {
      setBetMessage('Please login to place a bet');
      return;
    }

    // Validate user object has all required fields
    if (!user || !user.id || !user.phone) {
      setBetMessage('User data incomplete. Please login again.');
      console.error('Incomplete user data:', user);
      return;
    }

    // Check if round is selected
    if (!selectedRound) {
      setBetMessage('Please select a round first');
      return;
    }

    // Validate round has start and end times
    if (!selectedRound.startTime || !selectedRound.endTime) {
      setBetMessage('Selected round is missing time information');
      return;
    }

    // Check if round time is selected
    if (!selectedRoundTime) {
      setBetMessage('Please select a round time');
      return;
    }

    // Check if bet amount is valid
    if (totalAmount <= 0 || isNaN(totalAmount)) {
      setBetMessage('Please enter a valid bet amount');
      return;
    }

    // Ensure betAmount is a number
    if (typeof totalAmount !== 'number') {
      setBetMessage('Invalid bet amount format');
      return;
    }

    // Check if game data is available
    if (!game || !game.name) {
      setBetMessage('Game data not available');
      return;
    }

    // Check if game ID is valid
    if (!id || id === 'undefined' || id === 'null') {
      setBetMessage('Invalid game ID');
      return;
    }

    // Validate JODI bet requirements
    if (activeTab === 'JODI' && (!selectedNumber || !selectedAmount)) {
      setBetMessage('Please select a number and enter amount for JODI bet');
      return;
    }

    // Validate HARUF bet requirements
    if (activeTab === 'HARUF') {
      const activeBets = Object.values(harufBets).filter(value => value && parseInt(value) > 0);
      if (activeBets.length === 0) {
        setBetMessage('Please enter an amount for HARUF bet');
        return;
      }
      
      // Ensure only ONE haruf bet is placed at a time
      if (activeBets.length > 1) {
        setBetMessage('You can only place one HARUF bet at a time. Please select only one combination.');
        return;
      }
    }

    setPlacingBet(true);
    setBetMessage('');

    try {
      const betData = activeTab === 'JODI' ? { selectedNumber, jodiAmount: parseInt(selectedAmount) } : { harufBets };

        // Prepare bet data with validation
        const betPayload = {
          userId: user.id,
          userPhone: user.phone,
          gameId: id,
          gameName: game.name,
          roundId: selectedRoundTime,
          roundStartTime: selectedRound?.startTime || '',
          roundEndTime: selectedRound?.endTime || '',
          betnumber: activeTab === 'JODI' ? selectedNumber : getHarufBetKey(),
          betType: activeTab,
          betAmount: totalAmount
        };

        // Additional validation for betnumber
        if (activeTab === 'JODI' && (!selectedNumber || selectedNumber === '')) {
          setBetMessage('Please select a valid number for JODI bet');
          setPlacingBet(false);
          return;
        }

        // Validate HARUF bet has at least one bet amount
        if (activeTab === 'HARUF') {
          const activeBets = Object.values(harufBets).filter(value => value && parseInt(value) > 0);
          if (activeBets.length === 0) {
            setBetMessage('Please enter at least one amount for HARUF bet');
            setPlacingBet(false);
            return;
          }
        }

        // Final validation - ensure no undefined or null values
        const requiredFields = ['userId', 'userPhone', 'gameId', 'gameName', 'roundId', 'roundStartTime', 'roundEndTime', 'betnumber', 'betType', 'betAmount'];
        const missingFields = requiredFields.filter(field => {
          const value = betPayload[field];
          if (field === 'betnumber') {
            // betnumber can be '0' or any string, just not empty/undefined/null
            return !value || value === '';
          }
          if (field === 'betAmount') {
            // betAmount must be > 0
            return !value || value <= 0;
          }
          return !value;
        });
        
        if (missingFields.length > 0) {
          setBetMessage(`Missing required fields: ${missingFields.join(', ')}`);
          setPlacingBet(false);
          return;
        }

        // Debug logging to see what's being sent
        console.log('Bet Payload:', betPayload);
        console.log('User data:', user);
        console.log('Game data:', game);
        console.log('Selected Round:', selectedRound);
        console.log('Selected Round Time:', selectedRoundTime);

        const response = await fetch('/api/userbet', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(betPayload),
        });

      const result = await response.json();

      if (result.message === 'Bet placed successfully') {
        setBetMessage('Bet placed successfully!');
        // Clear selections after successful bet
        setSelectedNumber(null);
        setSelectedAmount('');
        setHarufBets({});
        // Keep the selected round to allow multiple bets on same time
        // setSelectedRound(null);
        // setSelectedRoundTime('');
      } else {
        setBetMessage(result.message || 'Failed to place bet');
      }
    } catch (error) {
      console.error('Error placing bet:', error);
      setBetMessage('Error placing bet. Please try again.');
    } finally {
      setPlacingBet(false);
    }
  };

  const handleHarufChange = (key, value) => {
    const numeric = value.replace(/[^0-9]/g, '')
    
    if (numeric && parseInt(numeric) > 0) {
      // If user is entering a new bet, clear all other haruf bets
      // This ensures only ONE haruf bet can be active at a time
      setHarufBets({ [key]: numeric });
    } else {
      // If clearing a bet, just update that specific key
      setHarufBets((prev) => ({ ...prev, [key]: numeric }));
    }
  }

  const generateNumbers = () => {
    const numbers = []
    for (let i = 0; i <= 99; i++) {
      numbers.push(i.toString().padStart(2, '0'))
    }
    return numbers
  }

  const jodiAmount = useMemo(() => parseInt(selectedAmount) || 0, [selectedAmount])
  const harufAmount = useMemo(
    () => Object.values(harufBets).reduce((sum, v) => sum + (parseInt(v || '0', 10) || 0), 0),
    [harufBets]
  )
  const totalAmount = activeTab === 'JODI' ? jodiAmount : harufAmount

  const andarKeys = Array.from({ length: 10 }, (_, i) => `A${i}`)
  const baharKeys = Array.from({ length: 10 }, (_, i) => `B${i}`)

  // Function to get HARUF bet number string (for display)
  const getHarufBetNumber = () => {
    const activeHarufBets = Object.entries(harufBets)
      .filter(([key, value]) => value && parseInt(value) > 0)
      .map(([key, value]) => `${key}:${value}`);
    
    return activeHarufBets.length > 0 ? activeHarufBets.join(', ') : 'No bets';
  };

  // Function to get the specific HARUF key that was bet on (for database)
  const getHarufBetKey = () => {
    const activeHarufBets = Object.entries(harufBets)
      .filter(([key, value]) => value && parseInt(value) > 0);
    
    if (activeHarufBets.length === 0) return 'No bets';
    
    // For HARUF bets, user can only bet on ONE combination at a time
    // Return the first (and only) active bet key
    return activeHarufBets[0][0]; // Just the key, not comma-separated
  };

  // Show loading state while fetching game data
  if (loading) {
    return (
      <div className="min-h-screen bg-white text-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading game...</p>
        </div>
      </div>
    );
  }

  // Show error state if game fetch failed
  if (error) {
    return (
      <div className="min-h-screen bg-white text-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <p className="text-white text-lg mb-4">Error loading game</p>
          <p className="text-gray-400 text-sm">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 bg-pink-500 text-white px-6 py-2 rounded-lg hover:bg-pink-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Show error if no game data
  if (!game) {
    return (
      <div className="min-h-screen bg-white text-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-yellow-500 text-6xl mb-4">❌</div>
          <p className="text-white text-lg">Game not found</p>
          <button 
            onClick={() => window.history.back()} 
            className="mt-4 bg-pink-500 text-white px-6 py-2 rounded-lg hover:bg-pink-600 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
      );
  }

  const formatTime = (time) => {
    if (!time) return "";
    return new Date(`1970-01-01T${time}`).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="min-h-screen bg-white text-black">

      {/* Header */}
      <div className="flex items-center px-4 py-3 border-b border-gray-700">
        <button 
          onClick={() => window.history.back()} 
          className="text-white hover:text-pink-400 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="flex-1 text-center md:text-[50px] text-[30px] font-semibold">{game?.name || 'Loading...'}</h1>
        
        {/* Time Selection Dropdown */}
        <div className="relative">
  <select
    value={selectedRoundTime || ""}
    onChange={(e) => {
      const selectedTime = e.target.value;
      setSelectedRoundTime(selectedTime);

      // Find round by 24h value
      const round =
        game?.roundSettings?.[0]?.rounds?.find((r) => r.startTime === selectedTime) ||
        game?.roundSettings?.[1]?.rounds?.find((r) => r.startTime === selectedTime);

      setSelectedRound(round || null);
    }}
    className="bg-[#706988] hover:bg-[#5a5a7a] text-white px-4 py-2 rounded-lg border border-gray-600 outline-none focus:border-pink-500 min-w-[150px] appearance-none cursor-pointer"
  >
    <option value="" className="text-white">
      Select Time
    </option>

    {game?.roundSettings?.[0]?.rounds
      ?.filter((round) => {
        const [hours, minutes] = round.endTime.split(":").map(Number);
        const EndTime = new Date();
        EndTime.setHours(hours, minutes, 0, 0);

        return EndTime >= new Date();
      })
      .map((round) => (
        <option key={round.roundNumber} value={round.startTime}>
          {formatTime(round.startTime)}
        </option>
      )) || []}

    {game?.roundSettings?.[1]?.rounds
      ?.filter((round) => {
        const [hours, minutes] = round.endTime.split(":").map(Number);
        const EndTime = new Date();
        EndTime.setHours(hours, minutes, 0, 0);

        return EndTime >= new Date();
      })
      .map((round) => (
        <option key={round.roundNumber} value={round.startTime}>
          {formatTime(round.startTime)}
        </option>
      )) || []}
  </select>

  {/* Custom dropdown arrow */}
  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
    <svg
      className="w-4 h-4 text-white"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 9l-7 7-7-7"
      />
    </svg>
  </div>
</div>
      </div>

      {/* Tabs */}
      <div className="flex px-4 py-4">
        <button
          onClick={() => setActiveTab('JODI')}
          className={`flex-1 py-2 text-center font-medium  ${
            activeTab === 'JODI' ? ' bg-black text-white' : 'bg-white text-black'
          }`}
        >
          JODI
        </button>
        <button
          onClick={() => setActiveTab('HARUF')}
          className={`flex-1 py-2 text-center font-medium  ${
            activeTab === 'HARUF' ? ' bg-black text-white' : 'bg-white text-black'
          }`}
        >
          HARUF
        </button>
      </div>

      {/* Selected Round Display */}
      {selectedRoundTime && (
        <div className="px-4 pb-2">
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-lg text-center">
            <span className="font-medium">Selected Time: {formatTime(selectedRoundTime)}</span>
            {/* <button 
              onClick={() => {
                setSelectedRoundTime('');
                setSelectedRound(null);
              }}
              className="ml-2 text-green-600 hover:text-green-800 font-bold"
            >
              ×
            </button> */}
          </div>
        </div>
      )}

      {/* Content */}
      {activeTab === 'JODI' ? (
        <div className="px-4 pb-20">
          <div className="grid grid-cols-10 gap-1">
            {generateNumbers().map((number) => (
              <button
                key={number}
                onClick={() => handleNumberClick(number)}
                className={`aspect-square rounded border border-white text-sm font-medium transition-colors relative ${
                  selectedNumber === number
                    ? 'bg-pink-500 text-white'
                    : 'bg-[#706988] text-white hover:bg-pink-400'
                }`}
              >
                {number}
                {selectedNumber === number && selectedAmount && (
                  <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    ₹
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : (
<div className="px-4 pb-24">
  {/* HARUF Bet Instructions */}
  {/* <div className="px-4 pb-4">
    <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-2 rounded-lg text-center text-sm">
      <span className="font-medium">⚠️ HARUF Bet Rule:</span> You can only place one bet at a time. Selecting a new combination will clear the previous one.
    </div>
  </div> */}
  
  <div className="grid grid-cols-2 gap-4">
    {/* Andar */}
    <div className="border-1 border-white rounded-sm overflow-hidden">
      <div className="bg-[#706988] text-white border-t-2 border-l-2 border-r-2 border-white text-center py-3 text-xl font-semibold">Andar</div>
      <table className="w-full">
        <tbody>
          {andarKeys.map((key) => (
            <tr key={key} className="border-2 border-white">
              <td className="text-lg font-semibold px-3 py-3 w-1/2 border-2 border-white bg-[#706988]">{key}</td>
              <td className="px-3 py-3 w-1/2 bg-[#706988]">
                <input
                  value={harufBets[key] || ''}
                  onChange={(e) => handleHarufChange(key, e.target.value)}
                  placeholder=""
                  inputMode="numeric"
                  className="w-full bg-[#706988] text-white placeholder-gray-300 px-3 py-2 outline-none "
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {/* Bahar */}
    <div className="border-1 border-white rounded-sm overflow-hidden">
      <div className="bg-[#706988] text-white border-t-2 border-l-2 border-r-2 border-white text-center py-3 text-xl font-semibold">Bahar</div>
      <table className="w-full">
        <tbody>
          {baharKeys.map((key) => (
            <tr key={key} className="border-2 border-white">
              <td className="text-lg font-semibold px-3 py-3 w-1/2 border-2 border-white bg-[#706988]">{key}</td>
              <td className="px-3 py-3 w-1/2 bg-[#706988]">
                <input
                  value={harufBets[key] || ''}
                  onChange={(e) => handleHarufChange(key, e.target.value)}
                  placeholder=""
                  inputMode="numeric"
                  className="w-full bg-[#706988] text-white placeholder-gray-300  px-3 py-2 outline-none "
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
</div>

      )}

      {/* Amount Input Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-[#1A1A3A] border border-gray-700 rounded-lg p-6 w-80 max-w-[90%]">
            <h3 className="text-xl font-semibold text-white mb-4 text-center">
              Enter Amount for {selectedNumber}
            </h3>
            <input
              type="number"
              value={modalAmount}
              onChange={(e) => setModalAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full bg-[#706988] text-white border border-gray-600 rounded-lg px-4 py-3 mb-4 outline-none focus:border-pink-500"
              inputMode="numeric"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={handleModalCancel}
                className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleModalSubmit}
                className="flex-1 bg-pink-500 text-white py-3 rounded-lg font-medium hover:bg-pink-600 transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 rounded-t-lg p-4">
        <div className="flex flex-col space-y-2">
          {/* Bet Message */}
          {betMessage && (
            <div className={`text-center text-sm font-medium ${
              betMessage.includes('successfully') ? 'text-green-800' : 'text-red-800'
            }`}>
              {betMessage}
            </div>
          )}
          
          <div className="flex justify-between items-center">
            <div>
              <p className="text-white text-sm">Total Amount:</p>
              <p className="text-white text-xl font-bold">₹{totalAmount}</p>
            </div>
            <button 
              onClick={handlePlaceBet}
              disabled={placingBet || !selectedRound || totalAmount <= 0}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                placingBet || !selectedRound || totalAmount <= 0
                  ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              {placingBet ? 'Placing Bet...' : 'Place Bet'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default JodiHaruf