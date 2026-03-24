"use client";
import React, { useState, useEffect } from "react";

const page = () => {
  const [games, setGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [showGameList, setShowGameList] = useState(false);

  const [formData, setFormData] = useState({
    gameName: "",
    singlePattiRate: "",
    harupRate: "",
    openingTime: "12:00 AM",
    closingTime: "12:00 AM",
  });

  const [roundSettings, setRoundSettings] = useState([
    {
      id: 1,
      startTime: "11:00",
      endTime: "16:00",
      duration: 15,
      rounds: [],
    },
    {
      id: 2,
      startTime: "16:00",
      endTime: "20:00",
      duration: 20,
      rounds: [],
    },
  ]);

  const [results, setResults] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [dailyResults, setDailyResults] = useState([]);
  const [toggleResults, setToggleResults] = useState(true);

  const formatTimeAMPM = (time24) => {
    if (!time24) return "";
    const [hours, minutes] = time24.split(":");
    let h = parseInt(hours, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12;
    h = h ? h : 12; // the hour '0' should be '12'
    return `${h}:${minutes} ${ampm}`;
  };

  // Load games from database on component mount
  useEffect(() => {
    fetchGames();
    // Don't auto-select any game - let user choose
  }, []);

  // Fetch all games from database
  const fetchGames = async () => {
    try {
      const response = await fetch("/api/games");
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          if (data.games.length === 0) {
            // No games exist, initialize with defaults
            await initializeDefaultGames();
          } else {
            setGames(data.games);
            // Don't auto-select any game - let user choose
            setSelectedGame(null);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching games:", error);
    }
  };

  // Initialize database with default games
  const initializeDefaultGames = async () => {
    try {
      const response = await fetch("/api/games/init", {
        method: "POST",
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setGames(data.games);
          // Don't auto-select any game - let user choose
          setSelectedGame(null);
        }
      }
    } catch (error) {
      console.error("Error initializing default games:", error);
    }
  };

  // Fetch daily results for selected date
  const fetchDailyResults = async (date, gameId = null) => {
    try {
      let url = `/api/results?date=${date}`;
      if (gameId) {
        url += `&gameId=${gameId}`;
      }

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setDailyResults(data.results);
        }
      }
    } catch (error) {
      console.error("Error fetching daily results:", error);
    }
  };

  // Load daily results when date changes
  useEffect(() => {
    if (selectedGame) {
      fetchDailyResults(selectedDate, selectedGame._id);
    }
  }, [selectedDate, selectedGame]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleRoundSettingChange = async (id, field, value) => {
    // Update local state
    setRoundSettings((prev) =>
      prev.map((round) =>
        round.id === id ? { ...round, [field]: value } : round,
      ),
    );

    // Save to database if a game is selected and not creating new
    if (selectedGame && !isCreatingNew) {
      try {
        const updatedRoundSettings = roundSettings.map((round) =>
          round.id === id ? { ...round, [field]: value } : round,
        );

        const response = await fetch("/api/games", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            gameId: selectedGame._id,
            roundSettings: updatedRoundSettings,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            // Update the games list with the new data
            setGames((prev) =>
              prev.map((g) => (g._id === selectedGame._id ? data.game : g)),
            );
            setSelectedGame(data.game);
          } else {
            console.error("Error saving round setting change: " + data.error);
          }
        } else {
          console.error("Failed to save round setting change");
        }
      } catch (error) {
        console.error("Error saving round setting change:", error);
      }
    }
  };

  const addRoundSetting = async () => {
    const newId = Math.max(...roundSettings.map((r) => r.id)) + 1;
    const newRoundSetting = {
      id: newId,
      startTime: "00:00",
      endTime: "00:00",
      duration: 15,
      rounds: [],
    };

    // Update local state
    setRoundSettings((prev) => [...prev, newRoundSetting]);

    // Save to database if a game is selected and not creating new
    if (selectedGame && !isCreatingNew) {
      try {
        const updatedRoundSettings = [...roundSettings, newRoundSetting];

        const response = await fetch("/api/games", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            gameId: selectedGame._id,
            roundSettings: updatedRoundSettings,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            // Update the games list with the new data
            setGames((prev) =>
              prev.map((g) => (g._id === selectedGame._id ? data.game : g)),
            );
            setSelectedGame(data.game);
          } else {
            alert("Error saving round setting: " + data.error);
          }
        } else {
          alert("Failed to save round setting");
        }
      } catch (error) {
        console.error("Error saving round setting:", error);
        alert("Error saving round setting: " + error.message);
      }
    }
  };

  const removeRoundSetting = async (id) => {
    // Update local state
    setRoundSettings((prev) => prev.filter((round) => round.id !== id));

    // Save to database if a game is selected and not creating new
    if (selectedGame && !isCreatingNew) {
      try {
        const updatedRoundSettings = roundSettings.filter(
          (round) => round.id !== id,
        );

        const response = await fetch("/api/games", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            gameId: selectedGame._id,
            roundSettings: updatedRoundSettings,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            // Update the games list with the new data
            setGames((prev) =>
              prev.map((g) => (g._id === selectedGame._id ? data.game : g)),
            );
            setSelectedGame(data.game);
          } else {
            alert("Error removing round setting: " + data.error);
          }
        } else {
          alert("Failed to remove round setting");
        }
      } catch (error) {
        console.error("Error removing round setting:", error);
        alert("Error removing round setting: " + error.message);
      }
    }
  };

  const generateRounds = (roundSetting) => {
    const rounds = [];
    const start = new Date(`2000-01-01T${roundSetting.startTime}`);
    const end = new Date(`2000-01-01T${roundSetting.endTime}`);
    const duration = roundSetting.duration;

    let current = new Date(start);
    let roundNumber = 1;

    while (current < end) {
      const roundEnd = new Date(current.getTime() + duration * 60000);
      if (roundEnd <= end) {
        rounds.push({
          id: `${roundSetting.id}-${roundNumber}`,
          roundNumber: roundNumber,
          startTime: current.toTimeString().slice(0, 5),
          endTime: roundEnd.toTimeString().slice(0, 5),
          result: "",
          isOpen: false,
          resultAdded: false,
          resultTimestamp: null,
        });
      }
      current = roundEnd;
      roundNumber++;
    }

    return rounds;
  };

  const updateRounds = async (roundSettingId) => {
    const roundSetting = roundSettings.find((r) => r.id === roundSettingId);
    if (roundSetting) {
      const newRounds = generateRounds(roundSetting);

      // Update local state
      setRoundSettings((prev) =>
        prev.map((r) =>
          r.id === roundSettingId ? { ...r, rounds: newRounds } : r,
        ),
      );

      // Save to database if a game is selected and not creating new
      if (selectedGame && !isCreatingNew) {
        try {
          const updatedRoundSettings = roundSettings.map((r) =>
            r.id === roundSettingId ? { ...r, rounds: newRounds } : r,
          );

          const response = await fetch("/api/games", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              gameId: selectedGame._id,
              roundSettings: updatedRoundSettings,
            }),
          });

          if (response.ok) {
            const data = await response.json();
            if (data.success) {
              // Update the games list with the new data
              setGames((prev) =>
                prev.map((g) => (g._id === selectedGame._id ? data.game : g)),
              );
              setSelectedGame(data.game);
              alert("Rounds generated and saved successfully!");
            } else {
              alert("Error saving rounds: " + data.error);
            }
          } else {
            alert("Failed to save rounds");
          }
        } catch (error) {
          console.error("Error saving rounds:", error);
          alert("Error saving rounds: " + error.message);
        }
      }
    }
  };

  const handleResultChange = (roundId, result) => {
    setResults((prev) => {
      const existing = prev.find((r) => r.roundId === roundId);
      if (existing) {
        return prev.map((r) => (r.roundId === roundId ? { ...r, result } : r));
      } else {
        return [
          ...prev,
          { roundId, result, timestamp: new Date().toISOString() },
        ];
      }
    });
  };

  const addResult = async (roundStartTime, result) => {
    if (!result.trim()) return;

    try {
      // Find the round details by startTime instead of round.id
      let roundDetails = null;
      let timeSlotId = null;

      for (const setting of roundSettings) {
        const round = setting.rounds.find(
          (r) => r.startTime === roundStartTime,
        );
        if (round) {
          roundDetails = round;
          timeSlotId = setting.id;
          break;
        }
      }

      if (!roundDetails) {
        alert("Round not found");
        return;
      }

      // Check if a result already exists for this round on the same date
      const existingResult = dailyResults.find(
        (r) => r.roundId === roundStartTime && r.date === selectedDate,
      );

      if (existingResult) {
        alert(
          `Result already exists for round ${roundStartTime} on ${selectedDate}. Please remove the existing result first.`,
        );
        return;
      }

      // Check if the selected date is in the past (not allowed)
      const selectedDateObj = new Date(selectedDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to start of day

      if (selectedDateObj < today) {
        alert(
          `Cannot add results for past dates. Please select today's date or a future date.`,
        );
        return;
      }

      // Create result data for the separate results table
      const resultData = {
        gameId: selectedGame._id,
        gameName: selectedGame.name,
        roundId: roundStartTime, // Use startTime as roundId to match user betting
        roundNumber: roundDetails.roundNumber,
        startTime: roundDetails.startTime,
        endTime: roundDetails.endTime,
        result: result,
        timeSlot: timeSlotId,
        isOpen: roundDetails.isOpen || false,
        date: selectedDate,
      };

      // Save result to the separate results table
      const response = await fetch("/api/results", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(resultData),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Update the round settings to mark result as added
          setRoundSettings((prev) =>
            prev.map((setting) => ({
              ...setting,
              rounds: setting.rounds.map((round) =>
                round.startTime === roundStartTime
                  ? {
                      ...round,
                      result: result,
                      resultAdded: true,
                      resultTimestamp: new Date().toISOString(),
                    }
                  : round,
              ),
            })),
          );

          // Update all user bets for this round with the new result
          // Use roundDetails.startTime as roundId to match user betting system
          await updateAllUserBets(
            roundDetails.startTime,
            result,
            selectedGame._id,
          );

          // Refresh daily results
          await fetchDailyResults(selectedDate, selectedGame._id);

          alert("Result added successfully! All user bets have been updated.");
        } else {
          alert("Error adding result: " + data.error);
        }
      } else {
        alert("Failed to add result");
      }
    } catch (error) {
      console.error("Error adding result:", error);
      alert("Error adding result: " + error.message);
    }
  };

  // Function to update all user bets when a result is added
  const updateAllUserBets = async (roundStartTime, result, gameId) => {
    try {
      console.log(
        `Updating bets for round time: ${roundStartTime}, game: ${gameId}, result: ${result}`,
      );

      // First, get all bets for this round from the bet collection
      const betsResponse = await fetch(
        `/api/bet?gameId=${gameId}&roundId=${roundStartTime}`,
      );
      if (!betsResponse.ok) {
        console.error("Failed to fetch bets for round time:", roundStartTime);
        return;
      }

      const betsData = await betsResponse.json();
      console.log("Bets response:", betsData);

      if (!betsData.success || !betsData.bets || betsData.bets.length === 0) {
        console.log(
          `No bets found for game ${gameId} and round time ${roundStartTime}`,
        );
        return;
      }

      // Filter bets to ensure they belong to the specific game
      const gameSpecificBets = betsData.bets.filter(
        (bet) => bet.gameId === gameId,
      );

      if (gameSpecificBets.length === 0) {
        console.log(
          `No bets found for the specific game ${gameId} and round time ${roundStartTime}`,
        );
        return;
      }

      console.log(
        `Found ${gameSpecificBets.length} bets to update for game ${gameId}`,
      );

      // Update each bet with the result
      const updatePromises = gameSpecificBets.map(async (bet) => {
        try {
          console.log(
            `Updating bet ${bet._id} for user ${bet.userPhone} in game ${bet.gameName}`,
          );

          const updateResponse = await fetch("/api/results/updateUserBet", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userId: bet.userId,
              betId: bet._id,
              result: result,
              gameId: gameId, // Pass the gameId to ensure only this game's bets are updated
            }),
          });

          if (updateResponse.ok) {
            const updateData = await updateResponse.json();
            console.log(`Bet ${bet._id} updated successfully:`, updateData);
          } else {
            const errorText = await updateResponse.text();
            console.error(`Failed to update bet ${bet._id}:`, errorText);
          }
        } catch (error) {
          console.error(`Error updating bet ${bet._id}:`, error);
        }
      });

      // Wait for all bet updates to complete
      await Promise.all(updatePromises);
      console.log(
        `Updated ${gameSpecificBets.length} bets for game ${gameId} and round time ${roundStartTime}`,
      );
    } catch (error) {
      console.error("Error updating user bets:", error);
    }
  };

  const removeResult = async (roundStartTime) => {
    try {
      // Find the existing result in daily results
      const existingResult = dailyResults.find(
        (r) => r.roundId === roundStartTime,
      );

      if (!existingResult) {
        alert("Result not found");
        return;
      }

      // Delete result from the separate results table
      const response = await fetch(
        `/api/results?resultId=${existingResult._id}`,
        {
          method: "DELETE",
        },
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Update the round settings to mark result as removed
          setRoundSettings((prev) =>
            prev.map((setting) => ({
              ...setting,
              rounds: setting.rounds.map((round) =>
                round.startTime === roundStartTime
                  ? {
                      ...round,
                      result: "",
                      resultAdded: false,
                      resultTimestamp: null,
                    }
                  : round,
              ),
            })),
          );

          // Refresh daily results
          await fetchDailyResults(selectedDate, selectedGame._id);

          alert("Result removed successfully!");
        } else {
          alert("Error removing result: " + data.error);
        }
      } else {
        alert("Failed to remove result");
      }
    } catch (error) {
      console.error("Error removing result:", error);
      alert("Error removing result: " + error.message);
    }
  };

  const createNewGame = () => {
    setIsCreatingNew(true);
    setSelectedGame(null);
    setFormData({
      gameName: "",
      singlePattiRate: "",
      harupRate: "",
      openingTime: "12:00 AM",
      closingTime: "12:00 AM",
    });
    setRoundSettings([
      {
        id: 1,
        startTime: "11:00",
        endTime: "16:00",
        duration: 15,
        rounds: [],
      },
      {
        id: 2,
        startTime: "16:00",
        endTime: "20:00",
        duration: 20,
        rounds: [],
      },
    ]);
    setResults([]);
    // Auto-expand the game list when creating new game
    setShowGameList(true);
  };

  const selectGame = (game) => {
    setSelectedGame(game);
    setIsCreatingNew(false);
    setFormData({
      gameName: game.name,
      singlePattiRate: game.singlePattiRate,
      harupRate: game.harupRate,
      openingTime: game.openingTime,
      closingTime: game.closingTime,
    });
    setRoundSettings(game.roundSettings || []);
    // Fetch daily results for the selected game and date
    fetchDailyResults(selectedDate, game._id);
    // Auto-collapse the game list after selection
    setShowGameList(false);
  };

  const saveGame = async () => {
    try {
      if (isCreatingNew) {
        // Create new game
        const gameData = {
          name: formData.gameName,
          singlePattiRate: formData.singlePattiRate,
          harupRate: formData.harupRate,
          openingTime: formData.openingTime,
          closingTime: formData.closingTime,
          roundSettings: roundSettings,
        };

        const response = await fetch("/api/games", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(gameData),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setGames((prev) => [...prev, data.game]);
            setSelectedGame(data.game);
            setIsCreatingNew(false);
            alert("Game created successfully!");
          } else {
            alert("Error creating game: " + data.error);
          }
        } else {
          alert("Failed to create game");
        }
      } else if (selectedGame) {
        // Update existing game
        const gameData = {
          gameId: selectedGame._id,
          name: formData.gameName,
          singlePattiRate: formData.singlePattiRate,
          harupRate: formData.harupRate,
          openingTime: formData.openingTime,
          closingTime: formData.closingTime,
          roundSettings: roundSettings,
        };

        const response = await fetch("/api/games", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(gameData),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setGames((prev) =>
              prev.map((g) => (g._id === selectedGame._id ? data.game : g)),
            );
            setSelectedGame(data.game);
            alert("Game updated successfully!");
          } else {
            alert("Error updating game: " + data.error);
          }
        } else {
          alert("Failed to update game");
        }
      }
    } catch (error) {
      console.error("Error saving game:", error);
      alert("Error saving game: " + error.message);
    }
  };

  const deleteGame = async (gameId) => {
    if (confirm("Are you sure you want to delete this game?")) {
      try {
        const response = await fetch(`/api/games?gameId=${gameId}`, {
          method: "DELETE",
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setGames((prev) => prev.filter((g) => g._id !== gameId));
            if (selectedGame && selectedGame._id === gameId) {
              setSelectedGame(games[0] || null);
            }
            alert("Game deleted successfully!");
          } else {
            alert("Error deleting game: " + data.error);
          }
        } else {
          alert("Failed to delete game");
        }
      } catch (error) {
        console.error("Error deleting game:", error);
        alert("Error deleting game: " + error.message);
      }
    }
  };

  const toggleGameStatus = async (gameId) => {
    try {
      const game = games.find((g) => g._id === gameId);
      if (!game) return;

      const newStatus = !game.isActive;

      // Use a more targeted update - only send the fields we want to change
      const response = await fetch("/api/games", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gameId: gameId,
          isActive: newStatus,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setGames((prev) =>
            prev.map((g) =>
              g._id === gameId ? { ...g, isActive: newStatus } : g,
            ),
          );
          if (selectedGame && selectedGame._id === gameId) {
            setSelectedGame((prev) => ({ ...prev, isActive: newStatus }));
          }
        } else {
          alert("Error updating game status: " + data.error);
        }
      } else {
        alert("Failed to update game status");
      }
    } catch (error) {
      console.error("Error toggling game status:", error);
      alert("Error updating game status: " + error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await saveGame();
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 w-screen text-black">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
            <div className="flex items-center">
              <div className="w-0 h-0 border-l-8 border-l-gray-600 border-t-4 border-t-transparent border-b-4 border-b-transparent mr-3"></div>
              <h1 className="text-2xl font-bold text-blue-600">
                Matka Game Management
              </h1>
            </div>
            {/* <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Date:</label>
                <div className="relative">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className={`px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      new Date(selectedDate) < new Date().setHours(0, 0, 0, 0)
                        ? 'border-red-300 bg-red-50'
                        : 'border-gray-300'
                    }`}
                  />
                  {new Date(selectedDate) < new Date().setHours(0, 0, 0, 0) && (
                    <div className="absolute top-full left-0 mt-1 text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1 whitespace-nowrap">
                      ⚠️ Past date - results not allowed
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={createNewGame}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 flex items-center space-x-2 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>Create New Game</span>
              </button>
            </div> */}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Games List Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 p-4 rounded-lg">
                {/* Games List Header - Clickable to expand/collapse */}
                <div
                  className="flex items-center justify-between cursor-pointer mb-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  onClick={() => setShowGameList(!showGameList)}
                >
                  <h2 className="text-lg font-semibold text-gray-800">
                    Games List
                  </h2>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded-full">
                      {games.length} games
                    </span>
                    <svg
                      className={`w-5 h-5 text-gray-600 transition-transform duration-200 ${showGameList ? "rotate-180" : ""}`}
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

                {/* Collapsible Games List */}
                {showGameList && (
                  <div className="space-y-2">
                    {games.map((game) => (
                      <div
                        key={game._id}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedGame?._id === game._id
                            ? "bg-blue-100 border border-blue-300"
                            : "bg-white border border-gray-200 hover:bg-gray-50"
                        }`}
                        onClick={() => selectGame(game)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-medium text-gray-800">
                              {game.name}
                            </h3>
                            {/* <p className="text-sm text-gray-600">{game.openingTime} - {game.closingTime}</p> */}
                          </div>
                          <div className="flex items-center space-x-2">
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${
                                game.isActive
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {game.isActive ? "Active" : "Inactive"}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleGameStatus(game._id);
                              }}
                              className={`p-1 rounded ${
                                game.isActive
                                  ? "text-green-600 hover:text-green-800"
                                  : "text-red-600 hover:text-red-800"
                              }`}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            </button>
                            {/* <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteGame(game._id);
                              }}
                              className="text-red-600 hover:text-red-800 p-1"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button> */}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Show selected game info when list is collapsed */}
                {!showGameList && selectedGame && (
                  <div className="bg-white p-3 rounded-lg border border-gray-200">
                    <h3 className="font-medium text-gray-800 mb-2">
                      Selected Game
                    </h3>
                    <div className="text-sm text-gray-600">
                      <p className="font-medium">{selectedGame.name}</p>
                      <p>
                        {selectedGame.openingTime} - {selectedGame.closingTime}
                      </p>
                      <span
                        className={`inline-block px-2 py-1 text-xs rounded-full mt-2 ${
                          selectedGame.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {selectedGame.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                )}

                {/* Show message when no game is selected and list is collapsed */}
                {!showGameList && !selectedGame && (
                  <div className="bg-white p-3 rounded-lg border border-gray-200 text-center">
                    <div className="p-2">
                      <svg
                        className="w-8 h-8 text-gray-400 mx-auto mb-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                        />
                      </svg>
                      <p className="text-sm text-gray-600 mb-2">
                        No game selected
                      </p>
                      <button
                        onClick={() => setShowGameList(true)}
                        className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                      >
                        Choose Game
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Game Details Form */}
            <div className="lg:col-span-3">
              {selectedGame || isCreatingNew ? (
                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Game Details Section */}
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">
                      {isCreatingNew
                        ? "Create New Game"
                        : `Edit Game: ${selectedGame?.name}`}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Game Name */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Game Name
                        </label>
                        <input
                          type="text"
                          value={formData.gameName}
                          onChange={(e) =>
                            handleInputChange("gameName", e.target.value)
                          }
                          placeholder="Enter Game Name"
                          disabled
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      {/* Single Patti Rate */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Single Patti Rate
                        </label>
                        <input
                          type="text"
                          value={formData.singlePattiRate}
                          onChange={(e) =>
                            handleInputChange("singlePattiRate", e.target.value)
                          }
                          placeholder="Enter Single Patti Rate"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      {/* Harup Rate */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Harup Rate
                        </label>
                        <input
                          type="text"
                          value={formData.harupRate}
                          onChange={(e) =>
                            handleInputChange("harupRate", e.target.value)
                          }
                          placeholder="Enter Harup Rate"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>

                    {/* Game Timings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                      {/* Opening Time */}
                      {/* <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Opening Time
                        </label>
                        <div className="relative">
                          <input
                            type="time"
                            value={formData.openingTime}
                            onChange={(e) => handleInputChange('openingTime', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                          />
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        </div>
                      </div> */}

                      {/* Closing Time */}
                      {/* <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Closing Time
                        </label>
                        <div className="relative">
                          <input
                            type="time"
                            value={formData.closingTime}
                            onChange={(e) => handleInputChange('closingTime', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                          />
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        </div>
                      </div> */}
                    </div>
                    <div className="w-full flex flex-row gap-4">
                      <button
                        type="button"
                        onClick={() => setToggleResults(true)}
                        className="
                       px-5 py-2.5
                       bg-blue-600
                       text-white
                       text-sm font-medium
                       rounded-lg
                       shadow-md
                       hover:bg-blue-700
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                       transition
                       "
                      >
                        <span>Round Settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setToggleResults(false)}
                        className="
                        px-5 py-2.5
                        bg-blue-600
                        text-white
                        text-sm font-medium
                        rounded-lg
                        shadow-md
                        hover:bg-blue-700
                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                        transition
                      "
                      >
                        <span>Results</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    {/* Round Settings Section */}
                    {toggleResults && (
                      <div className="bg-gray-50 p-6 rounded-lg">
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-xl font-semibold text-gray-800">
                            Round Settings
                          </h2>
                          <button
                            type="button"
                            onClick={addRoundSetting}
                            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 flex items-center space-x-2 transition-colors"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                              />
                            </svg>
                            <span>Add Time Slot</span>
                          </button>
                        </div>

                        <div className="space-y-4">
                          {roundSettings.map((setting, index) => (
                            <div
                              key={setting.id}
                              className="bg-white p-4 rounded-lg border border-gray-200"
                            >
                              <div className="flex items-center justify-between mb-3">
                                <h3 className="text-lg font-medium text-gray-700">
                                  Time Slot {index + 1}
                                </h3>
                                {roundSettings.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeRoundSetting(setting.id)
                                    }
                                    className="text-red-600 hover:text-red-800 p-1"
                                  >
                                    <svg
                                      className="w-5 h-5"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                      />
                                    </svg>
                                  </button>
                                )}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Start Time
                                  </label>
                                  <input
                                    type="time"
                                    value={setting.startTime}
                                    onChange={(e) =>
                                      handleRoundSettingChange(
                                        setting.id,
                                        "startTime",
                                        e.target.value,
                                      )
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  />
                                </div>

                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    End Time
                                  </label>
                                  <input
                                    type="time"
                                    value={setting.endTime}
                                    onChange={(e) =>
                                      handleRoundSettingChange(
                                        setting.id,
                                        "endTime",
                                        e.target.value,
                                      )
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  />
                                </div>

                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Round Duration (minutes)
                                  </label>
                                  <input
                                    type="number"
                                    min="5"
                                    max="60"
                                    value={setting.duration}
                                    onChange={(e) =>
                                      handleRoundSettingChange(
                                        setting.id,
                                        "duration",
                                        parseInt(e.target.value),
                                      )
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  />
                                </div>
                              </div>

                              <div className="mt-4">
                                <button
                                  type="button"
                                  onClick={() => updateRounds(setting.id)}
                                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                                >
                                  Generate Rounds
                                </button>
                              </div>

                              {/* Generated Rounds Display */}
                              {setting.rounds.length > 0 && (
                                <div className="mt-4">
                                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                                    Generated Rounds:
                                  </h4>
                                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                                    {setting.rounds.map((round) => (
                                      <div
                                        key={round.id}
                                        className="text-xs bg-gray-100 p-2 rounded text-center"
                                      >
                                        <div className="font-bold text-blue-600">
                                          Round {round.roundNumber}
                                        </div>
                                        <div className="font-medium">
                                          {formatTimeAMPM(round.startTime)}
                                        </div>
                                        <div className="text-gray-600">
                                          {formatTimeAMPM(round.endTime)}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Results Section */}
                    {!toggleResults && (
                      <div className="bg-gray-50 p-6 rounded-lg">
                        {/* <h2 className="text-xl font-semibold text-gray-800 mb-4">Results Management</h2>

                    <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h3 className="text-sm font-medium text-blue-800 mb-2">📋 Result Validation Rules:</h3>
                      <ul className="text-xs text-blue-700 space-y-1">
                        <li>• <strong>One Result Per Round:</strong> Each round can only have one result per date</li>
                        <li>• <strong>No Past Dates:</strong> Results cannot be added for past dates</li>
                        <li>• <strong>Remove First:</strong> To change a result, remove the existing one first</li>
                        <li>• <strong>Game Specific:</strong> Results only affect bets from the selected game</li>
                      </ul>
                    </div> */}

                        {roundSettings.map((setting) => (
                          <div key={setting.id} className="mb-6">
                            <h3 className="text-lg font-medium text-gray-700 mb-3">
                              Results for Time Slot {setting.id} (
                              {formatTimeAMPM(setting.startTime)} - {formatTimeAMPM(setting.endTime)})
                            </h3>

                            {setting.rounds.length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {setting.rounds.map((round) => (
                                  <div
                                    key={round.id}
                                    className="bg-white p-4 rounded-lg border border-gray-200"
                                  >
                                    <div className="flex items-center justify-between mb-3">
                                      <div>
                                        <span className="text-lg font-bold text-blue-600">
                                          Round {round.roundNumber}
                                        </span>
                                        <div className="text-sm text-gray-600">
                                          {formatTimeAMPM(round.startTime)} - {formatTimeAMPM(round.endTime)}
                                        </div>
                                      </div>
                                      <div
                                        className={`px-2 py-1 text-xs rounded-full ${
                                          dailyResults.find(
                                            (r) =>
                                              r.roundId === round.startTime,
                                          )
                                            ? "bg-green-100 text-green-800"
                                            : "bg-gray-100 text-gray-600"
                                        }`}
                                      >
                                        {dailyResults.find(
                                          (r) => r.roundId === round.startTime,
                                        )
                                          ? "Result Added"
                                          : "No Result"}
                                      </div>
                                    </div>

                                <div className="space-y-3">
                                  {(() => {
                                    const dailyResult = dailyResults.find(r => r.roundId === round.startTime)
                                    return dailyResult ? (
                                      <div className="bg-green-50 p-3 rounded-lg">
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <label className="block text-xs text-gray-600 mb-1">Current Result</label>
                                            <div className="text-lg font-bold text-green-700">{dailyResult.result}</div>
                                            <div className="text-xs text-gray-500 mt-1">
                                              Added: {new Date(dailyResult.addedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                          </div>
                                          {/* <button
                                            onClick={() => removeResult(round.startTime)}
                                            className="text-red-600 hover:text-red-800 p-2"
                                          >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                          </button> */}
                                        </div>
                                      </div>
                                    ) : (
                                      <div>
                                        <label className="block text-xs text-gray-600 mb-1">
                                          Add Result
                                        </label>
                                        {dailyResults.find(
                                          (r) =>
                                            r.roundId === round.startTime,
                                        ) && (
                                          <div className="mb-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-700">
                                            ⚠️ Result already exists for
                                            this round. Remove existing
                                            result first to add a new one.
                                          </div>
                                        )}
                                        <div className="flex space-x-2">
                                          <input
                                            type="text"
                                            placeholder="Enter result (e.g., 123)"
                                            id={`result-${round.id}`}
                                            disabled={
                                              !!dailyResults.find(
                                                (r) =>
                                                  r.roundId ===
                                                  round.startTime,
                                              )
                                            }
                                            className={`flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${
                                              dailyResults.find(
                                                (r) =>
                                                  r.roundId ===
                                                  round.startTime,
                                              )
                                                ? "bg-gray-100 cursor-not-allowed"
                                                : ""
                                            }`}
                                            onKeyPress={(e) => {
                                              if (e.key === "Enter") {
                                                const result =
                                                  e.target.value.trim();
                                                if (result) {
                                                  addResult(
                                                    round.startTime,
                                                    result,
                                                  );
                                                  e.target.value = "";
                                                }
                                              }
                                            }}
                                          />
                                          <button
                                            onClick={() => {
                                              const input =
                                                document.getElementById(
                                                  `result-${round.id}`,
                                                );
                                              const result =
                                                input.value.trim();
                                              if (result) {
                                                addResult(
                                                  round.startTime,
                                                  result,
                                                );
                                                input.value = "";
                                              }
                                            }}
                                            disabled={
                                              !!dailyResults.find(
                                                (r) =>
                                                  r.roundId ===
                                                  round.startTime,
                                              )
                                            }
                                            className={`px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors ${
                                              dailyResults.find(
                                                (r) =>
                                                  r.roundId ===
                                                  round.startTime,
                                              )
                                                ? "bg-gray-400 text-gray-600 cursor-not-allowed"
                                                : "bg-green-600 text-white hover:bg-green-700"
                                            }`}
                                          >
                                            <svg
                                              className="w-4 h-4"
                                              fill="none"
                                              stroke="currentColor"
                                              viewBox="0 0 24 24"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                              />
                                            </svg>
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })()}

                                  <div className="flex items-center space-x-2">
                                        {/* <input
                                        type="checkbox"
                                        id={`open-${round.id}`}
                                        checked={round.isOpen}
                                        onChange={async (e) => {
                                          const newIsOpen = e.target.checked


                                          setRoundSettings(prev => prev.map(s => ({
                                            ...s,
                                            rounds: s.rounds.map(r =>
                                              r.id === round.id ? { ...r, isOpen: newIsOpen } : r
                                            )
                                          })))


                                          if (selectedGame && !isCreatingNew) {
                                            try {
                                              const updatedRoundSettings = roundSettings.map(s => ({
                                                ...s,
                                                rounds: s.rounds.map(r =>
                                                  r.id === round.id ? { ...r, isOpen: newIsOpen } : r
                                                )
                                              }))

                                              const response = await fetch('/api/games', {
                                                method: 'PUT',
                                                headers: {
                                                  'Content-Type': 'application/json',
                                                },
                                                body: JSON.stringify({
                                                  gameId: selectedGame._id,
                                                  roundSettings: updatedRoundSettings
                                                }),
                                              })

                                              if (response.ok) {
                                                const data = await response.json()
                                                if (data.success) {

                                                  setGames(prev => prev.map(g => g._id === selectedGame._id ? data.game : g))
                                                  setSelectedGame(data.game)
                                                }
                                              }
                                            } catch (error) {
                                              console.error('Error saving round status:', error)
                                            }
                                          }
                                        }}
                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                      /> */}
                                        {/* <label htmlFor={`open-${round.id}`} className="text-xs text-gray-600">
                                        Round Open for Betting
                                      </label> */}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-gray-500 text-sm">
                                Generate rounds first to manage results
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex justify-end pt-4">
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center space-x-2 transition-colors"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                          />
                        </svg>
                        <span>
                          {isCreatingNew ? "Create Game" : "Save Changes"}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="bg-gray-50 p-8 rounded-lg text-center">
                  <div className="max-w-md mx-auto">
                    <div className="mb-6">
                      <svg
                        className="w-16 h-16 text-gray-400 mx-auto mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                    </div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">
                      No Game Selected
                    </h2>
                    <p className="text-gray-600 mb-6">
                      Please select a game from the sidebar to edit its
                      settings, manage rounds, and add results.
                    </p>
                    {/* <div className="space-y-3">
                      <button
                        onClick={() => setShowGameList(true)}
                        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                      >
                        View Games
                      </button>
                      <button
                        onClick={createNewGame}
                        className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
                      >
                        Create New Game
                      </button>
                    </div> */}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default page;
