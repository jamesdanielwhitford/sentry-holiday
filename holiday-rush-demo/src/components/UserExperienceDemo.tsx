'use client';

import React, { useState, useEffect } from 'react';
import * as Sentry from "@sentry/nextjs";

export default function UserExperienceDemo() {
  const [layoutShift, setLayoutShift] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false);
  const [brokenForm, setBrokenForm] = useState(false);
  const [brokenButton, setBrokenButton] = useState(false);
  const [loadingImages, setLoadingImages] = useState(false);

  // Trigger layout shift scenario
  const triggerLayoutShift = () => {
    setLayoutShift(true);
    Sentry.addBreadcrumb({
      message: 'Layout shift scenario triggered',
      category: 'user_experience',
      level: 'info',
    });
    
    // Simulate slow loading content that causes layout shift
    setTimeout(() => {
      setLayoutShift(false);
    }, 3000);
  };

  // Simulate slow loading content
  const triggerSlowContent = () => {
    setSlowLoading(true);
    Sentry.addBreadcrumb({
      message: 'Slow loading scenario triggered',
      category: 'user_experience',
      level: 'info',
    });

    // Simulate slow API call
    setTimeout(() => {
      setSlowLoading(false);
    }, 4000);
  };

  // Simulate broken form validation
  const handleBrokenForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setBrokenForm(true);
    
    try {
      const response = await fetch('/api/user-experience-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: 'form_validation_error' })
      });
      
      if (!response.ok) {
        const error = await response.json();
        console.error('Form validation error:', error);
      }
    } catch (error) {
      console.error('Form submission failed:', error);
    } finally {
      setTimeout(() => setBrokenForm(false), 2000);
    }
  };

  // Simulate unresponsive button (causes rage clicks)
  const handleUnresponsiveButton = async () => {
    setBrokenButton(true);
    
    try {
      const response = await fetch('/api/user-experience-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: 'rage_click_scenario' })
      });
      
      const result = await response.json();
      console.log('Button response:', result);
    } catch (error) {
      console.error('Button click failed:', error);
    } finally {
      setBrokenButton(false);
    }
  };

  // Simulate slow image loading causing layout issues
  const triggerSlowImages = async () => {
    setLoadingImages(true);
    
    try {
      const response = await fetch('/api/user-experience-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: 'slow_image_loading' })
      });
      
      const result = await response.json();
      console.log('Image loading result:', result);
    } catch (error) {
      console.error('Image loading failed:', error);
    } finally {
      setLoadingImages(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          User Experience Issues Demo
        </h2>
        <p className="text-gray-600 mb-6">
          Test scenarios that Session Replay captures and User Feedback can report on.
          Each scenario demonstrates common UX issues during high traffic periods.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Layout Shift Scenario */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Layout Shift Issue</h3>
            <p className="text-sm text-gray-600 mb-4">
              Simulates content that loads and causes elements to jump, making users miss buttons.
            </p>
            
            <button
              onClick={triggerLayoutShift}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mb-4"
            >
              Trigger Layout Shift
            </button>

            {layoutShift && (
              <div className="space-y-2 mb-4">
                <div className="h-4 bg-gray-300 rounded animate-pulse"></div>
                <div className="h-4 bg-gray-300 rounded animate-pulse w-3/4"></div>
              </div>
            )}

            <button
              className={`w-full bg-green-600 text-white px-4 py-2 rounded transition-all duration-300 ${
                layoutShift ? 'mt-16' : ''
              }`}
            >
              Add to Cart {layoutShift ? '(Moved!)' : ''}
            </button>
          </div>

          {/* Slow Loading Content */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Slow Loading Content</h3>
            <p className="text-sm text-gray-600 mb-4">
              Simulates slow product recommendations that frustrate users during peak traffic.
            </p>
            
            <button
              onClick={triggerSlowContent}
              className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 mb-4"
            >
              Load Recommendations
            </button>

            <div className="space-y-2">
              {slowLoading ? (
                <>
                  <div className="h-6 bg-gray-300 rounded animate-pulse"></div>
                  <div className="h-6 bg-gray-300 rounded animate-pulse"></div>
                  <div className="h-6 bg-gray-300 rounded animate-pulse"></div>
                </>
              ) : (
                <div className="text-sm text-gray-500">
                  Product recommendations will appear here...
                </div>
              )}
            </div>
          </div>

          {/* Broken Form Validation */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Confusing Form Behavior</h3>
            <p className="text-sm text-gray-600 mb-4">
              Form appears to work but provides no feedback - common checkout issue.
            </p>
            
            <form onSubmit={handleBrokenForm} className="space-y-3">
              <input
                type="email"
                placeholder="Email address"
                className="w-full p-2 border rounded"
                required
              />
              <button
                type="submit"
                className={`w-full px-4 py-2 rounded text-white ${
                  brokenForm 
                    ? 'bg-red-500' 
                    : 'bg-orange-600 hover:bg-orange-700'
                }`}
              >
                {brokenForm ? 'Something went wrong...' : 'Subscribe to Newsletter'}
              </button>
            </form>
          </div>

          {/* Unresponsive Button */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Unresponsive Button</h3>
            <p className="text-sm text-gray-600 mb-4">
              Button appears broken, causing users to click repeatedly (rage clicks).
            </p>
            
            <button
              onClick={handleUnresponsiveButton}
              disabled={brokenButton}
              className={`w-full px-4 py-2 rounded text-white transition-all ${
                brokenButton 
                  ? 'bg-gray-400 cursor-not-allowed opacity-50' 
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {brokenButton ? 'Processing...' : 'Apply Discount Code'}
            </button>
            
            {brokenButton && (
              <p className="text-xs text-gray-500 mt-2">
                This button will respond in 3 seconds - users don't know this!
              </p>
            )}
          </div>
        </div>

        {/* Slow Images Section */}
        <div className="mt-8 bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">Slow Image Loading</h3>
          <p className="text-sm text-gray-600 mb-4">
            Product images load slowly, causing layout shifts and poor user experience.
          </p>
          
          <button
            onClick={triggerSlowImages}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 mb-4"
          >
            Load Product Images
          </button>

          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                {loadingImages ? (
                  <div className="w-full h-full bg-gray-300 animate-pulse"></div>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                    Product {i + 1}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 border-l-4 border-blue-400 p-4">
          <h4 className="font-semibold text-blue-900 mb-2">Testing Instructions</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Try each scenario and notice how they affect your interaction experience</li>
            <li>• Session Replay will capture all your clicks, scrolls, and interactions</li>
            <li>• Use the User Feedback widget (bottom right) to report issues you encounter</li>
            <li>• These scenarios represent real problems that occur during holiday traffic spikes</li>
          </ul>
        </div>
      </div>
    </div>
  );
}