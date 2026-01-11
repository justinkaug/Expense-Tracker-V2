import logging
import sys
from datetime import datetime, timedelta
from pathlib import Path

# Create logs directory if it doesn't exist
LOGS_DIR = Path("logs")
LOGS_DIR.mkdir(exist_ok=True)

# Log rotation: Delete logs older than 90 days
def cleanup_old_logs(max_age_days: int = 90):
    """Remove log files older than max_age_days"""
    cutoff_date = datetime.now() - timedelta(days=max_age_days)
    deleted_count = 0
    
    for log_file in LOGS_DIR.glob("*.log"):
        try:
            # Get file modification time
            file_time = datetime.fromtimestamp(log_file.stat().st_mtime)
            
            if file_time < cutoff_date:
                log_file.unlink()
                deleted_count += 1
        except Exception as e:
            # Silently continue if we can't delete a file
            pass
    
    return deleted_count

# Clean up old logs on startup
deleted = cleanup_old_logs(90)
if deleted > 0:
    print(f"Cleaned up {deleted} old log file(s)")

# Configure logging format
LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
DATE_FORMAT = "%Y-%m-%d %H:%M:%S"

# Create formatters
detailed_formatter = logging.Formatter(LOG_FORMAT, DATE_FORMAT)
simple_formatter = logging.Formatter("%(levelname)s - %(message)s")

# Configure root logger
root_logger = logging.getLogger()
root_logger.setLevel(logging.INFO)

# Console handler (INFO and above)
console_handler = logging.StreamHandler(sys.stdout)
console_handler.setLevel(logging.INFO)
console_handler.setFormatter(simple_formatter)
root_logger.addHandler(console_handler)

# File handler for all logs
log_file = LOGS_DIR / f"app_{datetime.now().strftime('%Y%m%d')}.log"
file_handler = logging.FileHandler(log_file, encoding="utf-8")
file_handler.setLevel(logging.DEBUG)
file_handler.setFormatter(detailed_formatter)
root_logger.addHandler(file_handler)

# File handler for errors only
error_log_file = LOGS_DIR / f"error_{datetime.now().strftime('%Y%m%d')}.log"
error_handler = logging.FileHandler(error_log_file, encoding="utf-8")
error_handler.setLevel(logging.ERROR)
error_handler.setFormatter(detailed_formatter)
root_logger.addHandler(error_handler)

# Create logger instance for the application
logger = logging.getLogger("expense_tracker")

def get_logger(name: str = "expense_tracker") -> logging.Logger:
    """Get a logger instance with the specified name"""
    return logging.getLogger(f"expense_tracker.{name}")

# Log startup
logger.info("=" * 50)
logger.info("Logging system initialized")
logger.info(f"Log file: {log_file}")
logger.info(f"Error log file: {error_log_file}")
if deleted > 0:
    logger.info(f"Log rotation: Removed {deleted} log file(s) older than 90 days")
logger.info("=" * 50)
