"use client"

import React, { useState, useEffect, useRef } from 'react';

export const Selector = ({ label, options }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectorRef = useRef(null);


  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };


  const handleClickOutside = (event) => {
    if (selectorRef.current && !selectorRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };


  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);


    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);


  const handleOptionSelect = (option) => {

    setIsOpen(false);
  };

  return (
    <div ref={selectorRef} style={{ margin: '10px' }}>
      <button onClick={toggleDropdown} style={{ padding: '10px', cursor: 'pointer' }}>
        {label}
      </button>
      {isOpen && (
        <ul style={{ listStyle: 'none', padding: '10px', margin: '0', backgroundColor: '#f1f1f1', borderRadius: '4px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
          {options.map((option, index) => (
            <li
              key={index}
              style={{ padding: '8px 12px', cursor: 'pointer' }}
              onClick={() => handleOptionSelect(option)}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

