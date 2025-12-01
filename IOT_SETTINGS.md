# IoT Settings Configuration Guide

This guide provides comprehensive instructions for configuring IoT device settings in the application.

## Overview

The IoT Settings page (`/iot-settings`) allows you to configure REST API settings for simulated IoT devices ranging from `simdevice0001` to `simdevice1000`. This interface provides a centralized way to manage device communication, perform bulk actions, and monitor device operations.

## Accessing IoT Settings

**URL:** `/iot-settings`

**Authentication:** Required (JWT authentication)

**Role:** Any authenticated user

Navigate to the IoT Settings page by:
1. Logging into your account
2. Going to Dashboard (`/dashboard`)
3. Clicking on the "Settings" card or "IoT Device Monitor" from Quick Actions
4. Selecting "IoT Settings" from the navigation

## Page Features

### 1. REST API Configuration

Configure how the application communicates with IoT devices via REST API.

#### Fields:

- **API Base URL** (Required)
  - The base URL for the IoT device REST API
  - Example: `https://api.example.com/v1`
  - Format: Full URL with protocol (http:// or https://)
  
- **API Key** (Optional)
  - Authentication key for API requests
  - This field is password-protected for security
  - Leave empty if your API doesn't require authentication
  
- **Status Endpoint** (Required)
  - Endpoint template for checking device status
  - Default: `/devices/{device_id}/status`
  - Use `{device_id}` as a placeholder for the actual device ID
  - The application will replace `{device_id}` with device identifiers like `simdevice0001`
  
- **Polling Interval** (Required)
  - How often to poll device status in seconds
  - Range: 5-300 seconds
  - Default: 30 seconds
  - Lower values provide more real-time data but increase API calls

#### Configuration Storage:

Configuration is saved to browser's `localStorage` with the key `iotApiConfig`.

### 2. Bulk Device Actions

Perform operations on all 1000 simulated devices at once.

#### Available Actions:

1. **Start All Devices**
   - Starts all 1000 simulated devices
   - Button Color: Green
   - Use Case: Initialize devices after maintenance or restart
   
2. **Stop All Devices**
   - Stops all 1000 simulated devices
   - Button Color: Red
   - Use Case: Emergency shutdown or maintenance mode
   
3. **Reboot All Devices**
   - Restarts all 1000 simulated devices
   - Button Color: Orange/Warning
   - Use Case: Apply configuration changes or clear device state

#### Progress Modal:

When executing bulk actions:
- A modal displays showing progress
- Progress bar updates in real-time
- Shows number of devices processed
- Processes devices in batches of 50 for efficiency
- Cannot be dismissed until action completes

### 3. Device Range Configuration

Configure which devices are affected by bulk actions.

#### Fields:

- **Device ID Pattern**: `simdevice` (Read-only)
  - Base pattern for all device IDs
  
- **Start Range**
  - First device number in the range
  - Default: 1 (corresponds to simdevice0001)
  - Range: 1-1000
  
- **End Range**
  - Last device number in the range
  - Default: 1000 (corresponds to simdevice1000)
  - Range: 1-1000

**Example:** Setting Start Range to 100 and End Range to 200 will affect devices `simdevice0100` through `simdevice0200` (101 devices).

### 4. Action Log

Tracks all configuration changes and bulk actions performed.

#### Log Entries Include:

- **Timestamp**: When the action was executed
- **Action**: Type of action (config, start, stop, reboot)
- **Details**: Description of what was done
- **Status**: Success or failure indication

#### Log Management:

- Logs are displayed in reverse chronological order (newest first)
- Click "Clear Log" to remove all entries
- Logs are stored in memory and cleared on page refresh

## API Integration

### Expected API Structure

When you configure the REST API settings, the application expects your IoT API to follow this structure:

#### Device Status Endpoint

**Endpoint Pattern:** `{apiBaseUrl}{statusEndpoint}`

**Example:** `https://api.example.com/v1/devices/simdevice0001/status`

**Method:** `GET`

**Headers (if API Key is configured):**
```http
Authorization: Bearer {apiKey}
```
or
```http
X-API-Key: {apiKey}
```

### Required JSON Response Fields

When calling the status endpoint for a device, your API **MUST** return a JSON response with the following fields:

```json
{
  "device_id": "string",      // Required: Unique identifier (e.g., "simdevice0001")
  "status": "string",         // Required: Device status (e.g., "online", "offline", "error")
  "name": "string",           // Optional: Human-readable device name
  "type": "string",           // Optional: Device type (e.g., "sensor", "actuator", "gateway")
  "location": "string",       // Optional: Physical or logical location
  "firmware_version": "string", // Optional: Current firmware version
  "last_seen": "ISO8601",     // Required: Last communication timestamp (e.g., "2024-01-01T12:00:00Z")
  "metrics": {                // Optional: Device-specific metrics
    "temperature": "number",  // Example metric
    "humidity": "number",     // Example metric
    "battery": "number"       // Example: battery percentage (0-100)
  },
  "health": {                 // Optional: Health indicators
    "cpu_usage": "number",    // CPU usage percentage (0-100)
    "memory_usage": "number", // Memory usage percentage (0-100)
    "disk_usage": "number"    // Disk usage percentage (0-100)
  },
  "capabilities": ["string"], // Optional: List of device capabilities
  "configuration": {}         // Optional: Device-specific configuration object
}
```

### Minimum Required Fields

At minimum, your API response **MUST** include:

```json
{
  "device_id": "simdevice0001",
  "status": "online",
  "last_seen": "2024-01-01T12:00:00Z"
}
```

### Status Values

The `status` field should use one of these standardized values:

- `online` - Device is operational and connected
- `offline` - Device is not connected
- `error` - Device has encountered an error
- `maintenance` - Device is in maintenance mode
- `starting` - Device is starting up
- `stopping` - Device is shutting down
- `rebooting` - Device is rebooting

### Error Response

If the device status cannot be retrieved, your API should return:

**Status Code:** `404 Not Found` or `500 Internal Server Error`

```json
{
  "error": "string",           // Required: Error type
  "message": "string",         // Required: Human-readable error message
  "device_id": "string",       // Optional: Device that caused the error
  "timestamp": "ISO8601"       // Optional: When the error occurred
}
```

## Usage Examples

### Example 1: Configure API for Production Environment

1. Navigate to IoT Settings page
2. Enter API Base URL: `https://iot-api.production.com/v1`
3. Enter API Key: `prod_api_key_abc123xyz`
4. Set Status Endpoint: `/devices/{device_id}/status`
5. Set Polling Interval: `60` seconds (for production to reduce load)
6. Click "Save Configuration"

### Example 2: Start All Devices in a Range

1. Set Device Start Range: `1`
2. Set Device End Range: `1000`
3. Click "Start All" button
4. Monitor progress in the modal
5. Check Action Log for confirmation

### Example 3: Emergency Stop Specific Device Range

1. Set Device Start Range: `500`
2. Set Device End Range: `600`
3. Click "Stop All" button
4. Verify in Action Log that 101 devices (simdevice0500-simdevice0600) were stopped

## Troubleshooting

### Configuration Not Saving

**Problem:** Configuration doesn't persist after page refresh

**Solution:** 
- Check browser's localStorage is enabled
- Check browser console for errors
- Verify you clicked "Save Configuration" button
- Try clearing browser cache and reconfiguring

### API Calls Failing

**Problem:** Device status cannot be retrieved

**Solution:**
- Verify API Base URL is correct and accessible
- Check API Key is valid
- Ensure Status Endpoint pattern is correct
- Verify network connectivity
- Check CORS settings on your API server
- Review browser console for detailed error messages

### Bulk Actions Taking Too Long

**Problem:** Bulk actions timeout or take excessive time

**Solution:**
- This is expected for 1000 devices - each batch processes 50 devices
- Reduce device range to process fewer devices
- Increase polling interval to reduce API load
- Ensure your backend can handle concurrent requests

### Invalid Device Range

**Problem:** Start range is greater than end range

**Solution:**
- Ensure Start Range ≤ End Range
- Valid ranges are 1-1000
- Reset to defaults (1-1000) if confused

## Security Considerations

1. **API Key Storage**: API keys are stored in browser's localStorage. For production:
   - Use secure HTTPS connections
   - Consider server-side key storage
   - Rotate API keys regularly
   - Use read-only keys when possible

2. **Authentication**: 
   - IoT Settings page requires user authentication
   - Ensure users only have access to devices they should manage

3. **Rate Limiting**:
   - Be mindful of API rate limits
   - Adjust polling intervals appropriately
   - Stagger bulk operations if needed

## Best Practices

1. **Polling Interval**:
   - Development: 30-60 seconds
   - Production: 60-300 seconds
   - Critical systems: 10-30 seconds

2. **Device Range Management**:
   - Test with small ranges first (e.g., 1-10)
   - Use full range (1-1000) only when necessary
   - Document device ranges for different environments

3. **Configuration Management**:
   - Save different configurations for dev/staging/production
   - Document API endpoint changes
   - Keep API keys secure and separate from configuration

4. **Monitoring**:
   - Regularly check Action Log for failures
   - Monitor API response times
   - Set up alerts for device offline status

## Related Pages

- **IoT Dashboard** (`/iot-dashboard`): Monitor device status in real-time
- **Dashboard** (`/dashboard`): Main application dashboard with quick access to IoT features

## Support

For issues or questions about IoT Settings:
1. Check this documentation first
2. Review Action Log for error details
3. Check browser console for JavaScript errors
4. Verify API endpoint is accessible
5. Contact system administrator with specific error messages

## Technical Implementation Notes

### Frontend (Client-Side)

- **Framework**: Handlebars template with Bootstrap 5
- **Storage**: Browser localStorage for configuration persistence
- **Progress**: Simulated batch processing for demonstration
- **Validation**: Client-side form validation

### Backend Integration Points

The IoT Settings page is primarily a frontend configuration interface. For full integration:

1. Implement actual API calls to IoT devices
2. Add server-side configuration storage
3. Implement real device management endpoints
4. Add authentication/authorization for device access
5. Set up WebSocket or Server-Sent Events for real-time updates

## Changelog

- **v1.0.0** (Initial Release)
  - REST API configuration
  - Bulk device actions (Start, Stop, Reboot)
  - Device range configuration
  - Action logging
  - localStorage persistence
