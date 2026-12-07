import React from 'react';
import { motion } from 'motion/react';

// Pasaport damgası görünümlü ülke etiketi; görünür olunca "basılır".
const PassportStamp = ({ label, date, className = '', delay = 0 }) => {
    const shortDate = date
        ? new Date(date).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }).toLocaleUpperCase('tr-TR')
        : null;

    return (
        <motion.span
            className={`passport-stamp ${className}`}
            initial={{ opacity: 0, scale: 1.8, rotate: -14 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -6 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22, mass: 0.7, delay }}
        >
            <span className="passport-stamp-name">{label}</span>
            {shortDate && <span className="passport-stamp-date">{shortDate}</span>}
        </motion.span>
    );
};

export default PassportStamp;
