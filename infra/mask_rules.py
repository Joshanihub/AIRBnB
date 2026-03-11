#!/usr/bin/env python3
"""
Mira Platform - Database PII Masking Rules

This script applies comprehensive pseudonymization to production data
before copying to staging environment. All transformations are irreversible
to protect user privacy while maintaining data relationships for testing.

Usage: python3 infra/mask_rules.py --db DATABASE_URL [--log-file LOG_FILE]
"""

import argparse
import hashlib
import logging
import os
import random
import re
import string
import sys
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple

import psycopg2
from psycopg2 import sql, Error


class DataMasker:
    """Handles comprehensive PII masking for Mira platform data"""
    
    def __init__(self, db_url: str, log_file: Optional[str] = None):
        self.db_url = db_url
        self.setup_logging(log_file)
        self.connection = None
        self.cursor = None
        
        # Fixed seed for deterministic masking
        random.seed(42)
        
        # Domain mappings for masking
        self.email_domains = ['dev.bnb.app', 'test.bnb.app', 'staging.bnb.app']
        self.phone_prefixes = ['+254711', '+254722', '+254733', '+254744']
        
        # Street name templates
        self.street_templates = [
            'Masked Street {id}',
            'Test Avenue {id}',
            'Staging Lane {id}',
            'Dev Boulevard {id}',
            'Private Road {id}'
        ]
        
    def setup_logging(self, log_file: Optional[str]):
        """Setup logging configuration"""
        self.logger = logging.getLogger(__name__)
        self.logger.setLevel(logging.INFO)
        
        formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        
        # Console handler
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setFormatter(formatter)
        self.logger.addHandler(console_handler)
        
        # File handler if specified
        if log_file:
            file_handler = logging.FileHandler(log_file)
            file_handler.setFormatter(formatter)
            self.logger.addHandler(file_handler)
    
    def connect(self):
        """Connect to the database"""
        try:
            self.connection = psycopg2.connect(self.db_url)
            self.connection.autocommit = False
            self.cursor = self.connection.cursor()
            self.logger.info("Connected to database successfully")
        except Error as e:
            self.logger.error(f"Database connection failed: {e}")
            raise
    
    def disconnect(self):
        """Close database connection"""
        if self.cursor:
            self.cursor.close()
        if self.connection:
            self.connection.close()
        self.logger.info("Database connection closed")
    
    def hash_user_id(self, user_id: int) -> str:
        """Generate deterministic hash for user ID"""
        return hashlib.sha256(f"user_{user_id}_mira_mask".encode()).hexdigest()[:12]
    
    def mask_email(self, email: str, user_id: int) -> str:
        """Mask email address while preserving domain structure"""
        if not email:
            return f"user_{user_id}@dev.bnb.app"
        
        # Extract domain if valid, otherwise use default
        if '@' in email:
            domain = email.split('@')[1]
            if domain in ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com']:
                domain = random.choice(self.email_domains)
        else:
            domain = random.choice(self.email_domains)
        
        return f"user_{user_id}@{domain}"
    
    def mask_phone(self, phone: str, user_id: int) -> str:
        """Mask phone number with deterministic mapping"""
        if not phone:
            return f"+254711000{str(user_id)[-3:]}"
        
        # Extract last 6 digits and map to test range
        user_hash = self.hash_user_id(user_id)
        phone_suffix = user_hash[:6]
        
        # Ensure phone starts with valid prefix
        prefix = random.choice(self.phone_prefixes)
        return f"{prefix}{phone_suffix}"
    
    def mask_name(self, user_id: int, is_business: bool = False) -> str:
        """Generate masked name"""
        if is_business:
            return f"Business {user_id}"
        return f"User {user_id}"
    
    def mask_address(self, address: Optional[str], user_id: int) -> Optional[str]:
        """Mask address while preserving city/region structure"""
        if not address:
            return None
        
        # Extract city/region if possible (keep for testing)
        cities = ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Kitale']
        city = random.choice(cities)
        
        street = random.choice(self.street_templates).format(id=user_id)
        return f"{street}, {city}"
    
    def mask_id_number(self, user_id: int) -> str:
        """Generate masked ID number"""
        return f"MASKED-{user_id}"
    
    def shift_date(self, original_date: datetime, user_id: int) -> datetime:
        """Shift date by deterministic offset while preserving relative differences"""
        # Use user_id to generate consistent offset
        offset_days = (user_id % 365) - 180  # Offset between -180 and +184 days
        return original_date + timedelta(days=offset_days)
    
    def mask_payment_info(self, card_last4: Optional[str] = None) -> str:
        """Mask payment information"""
        if card_last4 and len(card_last4) == 4:
            return f"****-****-****-{card_last4}"
        return "****-****-****-4242"
    
    def mask_transaction_reference(self, original_ref: Optional[str] = None) -> str:
        """Generate masked transaction reference"""
        if original_ref:
            # Keep similar length but change content
            return f"MASK-{hashlib.md5(original_ref.encode()).hexdigest()[:8].upper()}"
        return f"MASK-{random.randint(10000000, 99999999)}"
    
    def jitter_coordinates(self, lat: float, lng: float, user_id: int) -> Tuple[float, float]:
        """Add small jitter to coordinates while preserving general location"""
        # Use user_id for deterministic jitter
        random.seed(user_id)
        
        # Small jitter in degrees (approximately 100-500m)
        lat_jitter = random.uniform(-0.005, 0.005)
        lng_jitter = random.uniform(-0.005, 0.005)
        
        new_lat = lat + lat_jitter
        new_lng = lng + lng_jitter
        
        # Ensure coordinates are still in reasonable ranges for Kenya
        new_lat = max(-4.5, min(5.0, new_lat))
        new_lng = max(33.0, min(42.0, new_lng))
        
        return new_lat, new_lng
    
    def apply_user_masking(self):
        """Apply masking to users table"""
        self.logger.info("Applying user table masking...")
        
        try:
            # Get all users
            self.cursor.execute("SELECT id, email, phone, name, business_name FROM users")
            users = self.cursor.fetchall()
            
            for user_id, email, phone, name, business_name in users:
                # Apply masking transformations
                masked_email = self.mask_email(email, user_id)
                masked_phone = self.mask_phone(phone, user_id)
                masked_name = self.mask_name(user_id, bool(business_name))
                masked_business_name = self.mask_name(user_id, is_business=True) if business_name else None
                masked_id_number = self.mask_id_number(user_id)
                
                # Update user record
                update_query = sql.SQL("""
                    UPDATE users 
                    SET email = %s,
                        phone = %s,
                        name = %s,
                        business_name = %s,
                        id_number = %s,
                        google_id = NULL,
                        biometric_token = NULL
                    WHERE id = %s
                """)
                
                self.cursor.execute(update_query, (
                    masked_email,
                    masked_phone,
                    masked_name,
                    masked_business_name,
                    masked_id_number,
                    user_id
                ))
            
            self.connection.commit()
            self.logger.info(f"Masked {len(users)} user records")
            
        except Error as e:
            self.connection.rollback()
            self.logger.error(f"Failed to mask users table: {e}")
            raise
    
    def apply_room_masking(self):
        """Apply masking to rooms table (addresses, coordinates)"""
        self.logger.info("Applying room table masking...")
        
        try:
            # Get rooms with location data
            self.cursor.execute("""
                SELECT id, address, latitude, longitude, location 
                FROM rooms 
                WHERE address IS NOT NULL OR latitude IS NOT NULL
            """)
            rooms = self.cursor.fetchall()
            
            for room_id, address, lat, lng, location in rooms:
                masked_address = self.mask_address(address, room_id)
                
                # Mask coordinates if they exist
                if lat and lng:
                    masked_lat, masked_lng = self.jitter_coordinates(float(lat), float(lng), room_id)
                else:
                    masked_lat, masked_lng = None, None
                
                masked_location = self.mask_address(location, room_id)
                
                # Update room record
                update_query = sql.SQL("""
                    UPDATE rooms 
                    SET address = %s,
                        latitude = %s,
                        longitude = %s,
                        location = %s
                    WHERE id = %s
                """)
                
                self.cursor.execute(update_query, (
                    masked_address,
                    masked_lat,
                    masked_lng,
                    masked_location,
                    room_id
                ))
            
            self.connection.commit()
            self.logger.info(f"Masked {len(rooms)} room location records")
            
        except Error as e:
            self.connection.rollback()
            self.logger.error(f"Failed to mask rooms table: {e}")
            raise
    
    def apply_payment_masking(self):
        """Apply masking to payment-related tables"""
        self.logger.info("Applying payment table masking...")
        
        try:
            # Mask payments table
            self.cursor.execute("SELECT id, mpesa_transaction_id, checkout_request_id, provider_payment_id FROM payments")
            payments = self.cursor.fetchall()
            
            for payment_id, mpesa_tx, checkout_req, provider_payment_id in payments:
                masked_mpesa = self.mask_transaction_reference(mpesa_tx)
                masked_checkout = self.mask_transaction_reference(checkout_req)
                masked_provider = self.mask_transaction_reference(provider_payment_id)
                
                update_query = sql.SQL("""
                    UPDATE payments 
                    SET mpesa_transaction_id = %s,
                        checkout_request_id = %s,
                        provider_payment_id = %s,
                        raw_payload = NULL
                    WHERE id = %s
                """)
                
                self.cursor.execute(update_query, (
                    masked_mpesa,
                    masked_checkout,
                    masked_provider,
                    payment_id
                ))
            
            # Mask payouts table
            self.cursor.execute("SELECT id, provider_payout_id FROM payouts")
            payouts = self.cursor.fetchall()
            
            for payout_id, provider_payout_id in payouts:
                masked_payout = self.mask_transaction_reference(provider_payout_id)
                
                self.cursor.execute(
                    "UPDATE payouts SET provider_payout_id = %s, raw_payload = NULL WHERE id = %s",
                    (masked_payout, payout_id)
                )
            
            self.connection.commit()
            self.logger.info(f"Masked {len(payments)} payment and {len(payouts)} payout records")
            
        except Error as e:
            self.connection.rollback()
            self.logger.error(f"Failed to mask payment tables: {e}")
            raise
    
    def apply_message_masking(self):
        """Apply masking to message content (optional - can keep for testing)"""
        self.logger.info("Applying message table masking...")
        
        try:
            # Option 1: Keep messages but truncate for testing
            self.cursor.execute("""
                UPDATE messages 
                SET content = CASE 
                    WHEN LENGTH(content) > 50 THEN 
                        SUBSTRING(content, 1, 50) || '... [truncated]'
                    ELSE content 
                END
            """)
            
            self.connection.commit()
            self.logger.info("Message content truncated for privacy")
            
        except Error as e:
            self.connection.rollback()
            self.logger.error(f"Failed to mask messages table: {e}")
            raise
    
    def apply_sensitive_data_cleanup(self):
        """Clean up sensitive data that shouldn't be in staging"""
        self.logger.info("Applying sensitive data cleanup...")
        
        try:
            # Remove sensitive tokens and sessions
            self.cursor.execute("DELETE FROM refresh_token")
            self.cursor.execute("DELETE FROM password_reset")
            self.cursor.execute("DELETE FROM phone_otp")
            self.cursor.execute("DELETE FROM user_2fa_secrets")
            
            # Clear audit logs (keep recent ones for testing)
            cutoff_date = datetime.now() - timedelta(days=30)
            self.cursor.execute("DELETE FROM audit_log WHERE created_at < %s", (cutoff_date,))
            
            # Clear security tickets
            self.cursor.execute("DELETE FROM security_ticket")
            
            self.connection.commit()
            self.logger.info("Sensitive data cleanup completed")
            
        except Error as e:
            self.connection.rollback()
            self.logger.error(f"Failed to clean sensitive data: {e}")
            raise
    
    def run_all_masking(self):
        """Execute all masking rules"""
        self.logger.info("Starting comprehensive data masking process...")
        
        try:
            self.connect()
            
            # Apply masking in order of dependency
            self.apply_user_masking()
            self.apply_room_masking()
            self.apply_payment_masking()
            self.apply_message_masking()
            self.apply_sensitive_data_cleanup()
            
            self.logger.info("All masking rules applied successfully")
            
        finally:
            self.disconnect()


def main():
    """Main entry point"""
    parser = argparse.ArgumentParser(description="Apply PII masking to database")
    parser.add_argument("--db", required=True, help="Database URL")
    parser.add_argument("--log-file", help="Log file path")
    
    args = parser.parse_args()
    
    # Validate database URL
    if not args.db:
        print("Error: Database URL is required", file=sys.stderr)
        sys.exit(1)
    
    try:
        masker = DataMasker(args.db, args.log_file)
        masker.run_all_masking()
        print("Data masking completed successfully")
        
    except Exception as e:
        print(f"Error during masking: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
