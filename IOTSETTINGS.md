# IoT Settings Documentation (IOTSETTINGS.md)

## 📋 목차 (Table of Contents) 

1. [개요 (Overview)](#개요-overview)
2. [현재 구현 상태 (Current Implementation Status)](#현재-구현-상태-current-implementation-status)
3. [IoT Dashboard 설명 (IoT Dashboard Description)](#iot-dashboard-설명-iot-dashboard-description)
4. [IoT Settings 설명 (IoT Settings Description)](#iot-settings-설명-iot-settings-description)
5. [API 연동 방법 (API Integration Guide)](#api-연동-방법-api-integration-guide)
6. [JSON 파일 구조 (JSON File Structure)](#json-파일-구조-json-file-structure)
7. [Production 모드 구현 가이드 (Production Mode Implementation)](#production-모드-구현-가이드-production-mode-implementation)
8. [설정 수정 방법 (How to Modify Settings)](#설정-수정-방법-how-to-modify-settings)

---

## 개요 (Overview)

이 문서는 nodejs-dev 애플리케이션의 IoT 관련 기능(IoT Dashboard 및 IoT Settings)에 대한 상세한 설명을 제공합니다. 현재 구현 상태, API 연동 방법, 데이터 구조, 그리고 프로덕션 환경으로 전환하는 방법을 포함합니다.

---

## 현재 구현 상태 (Current Implementation Status)

### ⚠️ 중요: 현재는 데모 모드입니다

**현재 `/iot-dashboard`와 `/iot-settings`는 완전한 데모(시뮬레이션) 모드로 작동합니다:**

- ✅ **UI만 구현됨**: 화면과 인터랙션은 완전히 작동합니다
- ❌ **백엔드 API 없음**: 실제 서버 API 엔드포인트가 존재하지 않습니다
- ❌ **데이터베이스 연동 없음**: 데이터가 저장되지 않습니다
- ✅ **LocalStorage 사용**: 설정은 브라우저의 localStorage에만 저장됩니다
- ✅ **시뮬레이션 데이터**: 모든 디바이스 데이터는 JavaScript로 생성된 랜덤 데이터입니다

### 파일 위치

- **Frontend Views**:
  - `/views/iot-dashboard.hbs` - IoT 대시보드 페이지
  - `/views/iot-settings.hbs` - IoT 설정 페이지
  
- **Backend Controllers**:
  - `/src/app.controller.ts` - 라우트만 정의됨 (API 로직 없음)

```typescript
// 현재 app.controller.ts의 IoT 관련 코드
@Get('iot-dashboard')
@UseGuards(JwtAuthGuard)
@Render('iot-dashboard')
async iotDashboard(@Req() req) {
  return {
    title: 'IoT Monitor',
    user: req.user,
  };
}

@Get('iot-settings')
@UseGuards(JwtAuthGuard)
@Render('iot-settings')
async iotSettings(@Req() req) {
  return {
    title: 'IoT Settings',
    user: req.user,
  };
}
```

> **Note**: 위 코드는 단순히 HTML 페이지를 렌더링만 합니다. 실제 IoT 데이터를 가져오거나 저장하는 로직은 없습니다.

---

## IoT Dashboard 설명 (IoT Dashboard Description)

### 접근 방법
- **URL**: `http://localhost:3000/iot-dashboard`
- **인증 필요**: Yes (JwtAuthGuard - 로그인 필요)

### 주요 기능

#### 1. 디바이스 그리드 (Device Grid)
- 1,000개의 시뮬레이션된 IoT 디바이스를 50x20 그리드로 표시
- 각 픽셀은 하나의 디바이스를 나타냄
- 색상으로 상태 표시:
  - 🟢 **녹색 (Online)**: 정상 작동 중인 디바이스
  - 🟡 **노란색 (Warning)**: 경고 상태의 디바이스
  - 🔴 **빨간색 (Offline)**: 오프라인 디바이스
  - ⚫ **회색 (Maintenance)**: 유지보수 중인 디바이스

#### 2. 상태 요약 카드 (Status Summary)
- 각 상태별 디바이스 개수를 실시간으로 표시
- Online, Warning, Offline, Maintenance 카운트

#### 3. 시스템 헬스 (System Health)
- Network Latency (네트워크 지연)
- CPU Usage (CPU 사용률)
- Memory Usage (메모리 사용률)
- Data Throughput (데이터 처리량)

#### 4. 활동 타임라인 차트 (Activity Timeline)
- Chart.js를 사용한 라인 차트
- 시간에 따른 온라인/오프라인 디바이스 수 추이

#### 5. 디바이스 타입 분포 (Device Type Distribution)
- 도넛 차트로 디바이스 타입별 분포 표시
- 타입: Sensor, Gateway, Controller, Actuator, Camera

#### 6. 최근 알림 (Recent Alerts)
- 디바이스 상태 변경 시 알림 표시
- Critical, Warning, Info 레벨

### 데이터 생성 로직 (현재 - 시뮬레이션)

```javascript
// iot-dashboard.hbs 내부 JavaScript
function initDevices() {
    devices = [];
    for (let i = 0; i < TOTAL_DEVICES; i++) {
        devices.push({
            id: `DEV-${String(i + 1).padStart(4, '0')}`,
            type: DEVICE_TYPES[Math.floor(Math.random() * DEVICE_TYPES.length)],
            location: DEVICE_LOCATIONS[Math.floor(Math.random() * DEVICE_LOCATIONS.length)],
            status: getRandomStatus(),
            temperature: (20 + Math.random() * 15).toFixed(1),
            humidity: (40 + Math.random() * 30).toFixed(0),
            lastSeen: new Date(Date.now() - Math.random() * 300000).toISOString()
        });
    }
}

function getRandomStatus() {
    const rand = Math.random();
    if (rand < 0.85) return 'online';      // 85% 확률로 온라인
    if (rand < 0.92) return 'warning';     // 7% 확률로 경고
    if (rand < 0.97) return 'offline';     // 5% 확률로 오프라인
    return 'maintenance';                   // 3% 확률로 유지보수
}
```

### 자동 새로고침
- **5초마다** 50개의 랜덤 디바이스 상태 업데이트
- 성능 최적화를 위해 전체 1000개가 아닌 일부만 업데이트

---

## IoT Settings 설명 (IoT Settings Description)

### 접근 방법
- **URL**: `http://localhost:3000/iot-settings`
- **인증 필요**: Yes (JwtAuthGuard - 로그인 필요)

### 주요 기능

#### 1. REST API 설정 (REST API Configuration)

현재 사용자가 설정할 수 있는 항목:

| 설정 항목 | 설명 | 기본값 | 예시 |
|----------|------|--------|------|
| **API Base URL** | IoT 디바이스 REST API의 베이스 URL | (비어있음) | `https://api.example.com/v1` |
| **API Key** | API 요청을 위한 인증 키 (선택사항) | (비어있음) | `sk_live_abc123xyz` |
| **Status Endpoint** | 디바이스 상태 확인 엔드포인트 템플릿 | `/devices/{device_id}/status` | `/devices/{device_id}/status` |
| **Polling Interval** | 디바이스 상태 폴링 간격 (초) | 30 | 5-300 사이 값 |

**저장 위치**: 브라우저의 localStorage (키: `iotApiConfig`)

```javascript
// 저장되는 JSON 구조
{
  "apiBaseUrl": "https://api.example.com/v1",
  "apiKey": "sk_live_abc123xyz",
  "statusEndpoint": "/devices/{device_id}/status",
  "pollingInterval": 30
}
```

#### 2. 대량 디바이스 작업 (Bulk Device Actions)

시뮬레이션된 1000개 디바이스(simdevice0001 ~ simdevice1000)에 대한 작업:

- **Start All Devices**: 모든 디바이스 시작
- **Stop All Devices**: 모든 디바이스 중지
- **Reboot All Devices**: 모든 디바이스 재부팅

**현재 동작**: 실제 API 호출 없이 진행률 바만 표시 (시뮬레이션)

#### 3. 디바이스 범위 설정 (Device Range Configuration)

- **Device ID Pattern**: `simdevice` (고정)
- **Start Range**: 시작 디바이스 번호 (기본값: 1)
- **End Range**: 종료 디바이스 번호 (기본값: 1000)

예시: simdevice0001, simdevice0002, ..., simdevice1000

#### 4. 작업 로그 (Action Log)

- 모든 설정 변경 및 작업 실행 기록
- 타임스탬프, 작업 타입, 상세 내역, 상태 표시

---

## API 연동 방법 (API Integration Guide)

### 현재 상태: API 없음

**현재는 API 엔드포인트가 존재하지 않습니다.** 프로덕션 모드로 전환하려면 다음 API 엔드포인트를 구현해야 합니다.

### 필요한 API 엔드포인트

#### 1. IoT 설정 관리 API

##### GET `/api/iot/settings` - 설정 조회
**Request:**
```http
GET /api/iot/settings
Authorization: Bearer {jwt_token}
Cookie: auth_token={jwt_token}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "apiBaseUrl": "https://api.example.com/v1",
    "apiKey": "sk_live_***xyz",  // API 키는 마스킹하여 반환
    "statusEndpoint": "/devices/{device_id}/status",
    "pollingInterval": 30,
    "deviceIdPattern": "simdevice",
    "deviceStartRange": 1,
    "deviceEndRange": 1000
  }
}
```

##### POST `/api/iot/settings` - 설정 저장
**Request:**
```http
POST /api/iot/settings
Authorization: Bearer {jwt_token}
Cookie: auth_token={jwt_token}
Content-Type: application/json

{
  "apiBaseUrl": "https://api.example.com/v1",
  "apiKey": "sk_live_abc123xyz",
  "statusEndpoint": "/devices/{device_id}/status",
  "pollingInterval": 30
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "IoT settings saved successfully",
  "data": {
    "id": 1,
    "userId": 123,
    "apiBaseUrl": "https://api.example.com/v1",
    "statusEndpoint": "/devices/{device_id}/status",
    "pollingInterval": 30,
    "updatedAt": "2024-12-02T12:30:00.000Z"
  }
}
```

#### 2. 디바이스 목록 API

##### GET `/api/iot/devices` - 디바이스 목록 조회
**Request:**
```http
GET /api/iot/devices?page=1&limit=100&status=online
Authorization: Bearer {jwt_token}
Cookie: auth_token={jwt_token}
```

**Query Parameters:**
- `page`: 페이지 번호 (기본값: 1)
- `limit`: 페이지당 항목 수 (기본값: 100, 최대: 1000)
- `status`: 필터 (online, warning, offline, maintenance, all)
- `type`: 디바이스 타입 필터 (Sensor, Gateway, Controller, Actuator, Camera)

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "devices": [
      {
        "id": "DEV-0001",
        "deviceId": "simdevice0001",
        "type": "Sensor",
        "location": "Building A",
        "status": "online",
        "temperature": 23.5,
        "humidity": 65,
        "lastSeen": "2024-12-02T12:30:00.000Z",
        "metadata": {
          "firmwareVersion": "1.2.3",
          "ipAddress": "192.168.1.101"
        }
      },
      {
        "id": "DEV-0002",
        "deviceId": "simdevice0002",
        "type": "Gateway",
        "location": "Building B",
        "status": "warning",
        "temperature": 35.2,
        "humidity": 45,
        "lastSeen": "2024-12-02T12:29:45.000Z",
        "metadata": {
          "firmwareVersion": "1.2.1",
          "ipAddress": "192.168.1.102"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 100,
      "total": 1000,
      "totalPages": 10
    }
  }
}
```

#### 3. 단일 디바이스 상태 API

##### GET `/api/iot/devices/:deviceId` - 특정 디바이스 상세 정보
**Request:**
```http
GET /api/iot/devices/simdevice0001
Authorization: Bearer {jwt_token}
Cookie: auth_token={jwt_token}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "DEV-0001",
    "deviceId": "simdevice0001",
    "type": "Sensor",
    "location": "Building A",
    "status": "online",
    "temperature": 23.5,
    "humidity": 65,
    "lastSeen": "2024-12-02T12:30:00.000Z",
    "metadata": {
      "firmwareVersion": "1.2.3",
      "ipAddress": "192.168.1.101",
      "model": "TempSensor-X1",
      "manufacturer": "IoTCorp"
    },
    "history": [
      {
        "timestamp": "2024-12-02T12:25:00.000Z",
        "temperature": 23.2,
        "humidity": 64
      },
      {
        "timestamp": "2024-12-02T12:20:00.000Z",
        "temperature": 23.0,
        "humidity": 63
      }
    ]
  }
}
```

#### 4. 대량 작업 API

##### POST `/api/iot/devices/bulk-action` - 대량 디바이스 작업
**Request:**
```http
POST /api/iot/devices/bulk-action
Authorization: Bearer {jwt_token}
Cookie: auth_token={jwt_token}
Content-Type: application/json

{
  "action": "start",  // start, stop, reboot
  "deviceIds": ["simdevice0001", "simdevice0002", ...],
  // 또는 범위 지정
  "range": {
    "start": 1,
    "end": 1000
  }
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "jobId": "job_abc123xyz",
    "action": "start",
    "totalDevices": 1000,
    "status": "processing",
    "message": "Bulk action queued successfully",
    "estimatedCompletion": "2024-12-02T12:35:00.000Z"
  }
}
```

##### GET `/api/iot/devices/bulk-action/:jobId` - 작업 진행 상태 확인
**Request:**
```http
GET /api/iot/devices/bulk-action/job_abc123xyz
Authorization: Bearer {jwt_token}
Cookie: auth_token={jwt_token}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "jobId": "job_abc123xyz",
    "action": "start",
    "status": "processing",  // queued, processing, completed, failed
    "progress": {
      "total": 1000,
      "processed": 650,
      "successful": 645,
      "failed": 5,
      "percentage": 65
    },
    "startedAt": "2024-12-02T12:30:00.000Z",
    "updatedAt": "2024-12-02T12:32:30.000Z",
    "completedAt": null,
    "failedDevices": [
      {
        "deviceId": "simdevice0015",
        "error": "Connection timeout"
      }
    ]
  }
}
```

#### 5. 대시보드 통계 API

##### GET `/api/iot/dashboard/stats` - 대시보드 통계
**Request:**
```http
GET /api/iot/dashboard/stats
Authorization: Bearer {jwt_token}
Cookie: auth_token={jwt_token}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "online": 850,
      "warning": 70,
      "offline": 50,
      "maintenance": 30,
      "total": 1000
    },
    "systemHealth": {
      "networkLatency": 25,
      "cpuUsage": 45,
      "memoryUsage": 62,
      "throughput": 35.7
    },
    "deviceTypes": {
      "Sensor": 300,
      "Gateway": 200,
      "Controller": 250,
      "Actuator": 150,
      "Camera": 100
    },
    "recentAlerts": [
      {
        "id": 1,
        "deviceId": "simdevice0042",
        "severity": "critical",
        "message": "Device simdevice0042 went offline",
        "timestamp": "2024-12-02T12:29:00.000Z"
      }
    ]
  }
}
```

### API 호출 예시 (Frontend)

#### JavaScript Fetch API 사용

```javascript
// 설정 저장
async function saveIoTSettings(settings) {
  try {
    const response = await fetch('/api/iot/settings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Cookie 포함
      body: JSON.stringify(settings)
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('Settings saved:', data.data);
      return data.data;
    } else {
      throw new Error(data.message || 'Failed to save settings');
    }
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
}

// 디바이스 목록 조회
async function fetchDevices(page = 1, limit = 100, status = 'all') {
  try {
    const params = new URLSearchParams({ page, limit, status });
    const response = await fetch(`/api/iot/devices?${params}`, {
      credentials: 'include'
    });
    
    const data = await response.json();
    
    if (data.success) {
      return data.data;
    } else {
      throw new Error(data.message || 'Failed to fetch devices');
    }
  } catch (error) {
    console.error('Error fetching devices:', error);
    throw error;
  }
}

// 대량 작업 실행
async function executeBulkAction(action, range) {
  try {
    const response = await fetch('/api/iot/devices/bulk-action', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ action, range })
    });
    
    const data = await response.json();
    
    if (data.success) {
      return data.data; // jobId와 상태 정보 반환
    } else {
      throw new Error(data.message || 'Failed to execute bulk action');
    }
  } catch (error) {
    console.error('Error executing bulk action:', error);
    throw error;
  }
}

// 작업 진행 상태 폴링
async function pollJobStatus(jobId) {
  const response = await fetch(`/api/iot/devices/bulk-action/${jobId}`, {
    credentials: 'include'
  });
  
  const data = await response.json();
  return data.data;
}
```

---

## JSON 파일 구조 (JSON File Structure)

### 1. 디바이스 데이터 JSON 구조

화면에 표시하기 위한 디바이스 데이터의 JSON 구조입니다.

#### devices.json (예시)
```json
{
  "devices": [
    {
      "id": "DEV-0001",
      "deviceId": "simdevice0001",
      "type": "Sensor",
      "location": "Building A",
      "status": "online",
      "temperature": 23.5,
      "humidity": 65,
      "lastSeen": "2024-12-02T12:30:00.000Z",
      "metadata": {
        "firmwareVersion": "1.2.3",
        "ipAddress": "192.168.1.101",
        "model": "TempSensor-X1",
        "manufacturer": "IoTCorp"
      }
    },
    {
      "id": "DEV-0002",
      "deviceId": "simdevice0002",
      "type": "Gateway",
      "location": "Building B",
      "status": "warning",
      "temperature": 35.2,
      "humidity": 45,
      "lastSeen": "2024-12-02T12:29:45.000Z",
      "metadata": {
        "firmwareVersion": "1.2.1",
        "ipAddress": "192.168.1.102",
        "model": "Gateway-Pro",
        "manufacturer": "IoTCorp"
      }
    }
  ],
  "summary": {
    "total": 1000,
    "online": 850,
    "warning": 70,
    "offline": 50,
    "maintenance": 30
  },
  "lastUpdated": "2024-12-02T12:30:00.000Z"
}
```

#### 필수 필드 설명

| 필드 | 타입 | 필수 | 설명 |
|-----|------|------|------|
| `id` | string | ✅ | 내부 디바이스 ID (고유) |
| `deviceId` | string | ✅ | 사용자가 보는 디바이스 ID (예: simdevice0001) |
| `type` | string | ✅ | 디바이스 타입 (Sensor, Gateway, Controller, Actuator, Camera) |
| `location` | string | ✅ | 디바이스 위치 |
| `status` | string | ✅ | 상태 (online, warning, offline, maintenance) |
| `temperature` | number | ❌ | 온도 (°C) |
| `humidity` | number | ❌ | 습도 (%) |
| `lastSeen` | string | ✅ | 마지막 통신 시각 (ISO 8601 형식) |
| `metadata` | object | ❌ | 추가 메타데이터 |

### 2. 설정 데이터 JSON 구조

#### iot-settings.json (예시)
```json
{
  "id": 1,
  "userId": 123,
  "apiBaseUrl": "https://api.example.com/v1",
  "apiKey": "sk_live_abc123xyz",
  "statusEndpoint": "/devices/{device_id}/status",
  "pollingInterval": 30,
  "deviceIdPattern": "simdevice",
  "deviceStartRange": 1,
  "deviceEndRange": 1000,
  "createdAt": "2024-12-01T10:00:00.000Z",
  "updatedAt": "2024-12-02T12:30:00.000Z"
}
```

### 3. 대시보드 통계 JSON 구조

#### dashboard-stats.json (예시)
```json
{
  "summary": {
    "online": 850,
    "warning": 70,
    "offline": 50,
    "maintenance": 30,
    "total": 1000
  },
  "systemHealth": {
    "networkLatency": 25,
    "cpuUsage": 45,
    "memoryUsage": 62,
    "throughput": 35.7
  },
  "deviceTypes": {
    "Sensor": 300,
    "Gateway": 200,
    "Controller": 250,
    "Actuator": 150,
    "Camera": 100
  },
  "recentAlerts": [
    {
      "id": 1,
      "deviceId": "simdevice0042",
      "severity": "critical",
      "message": "Device simdevice0042 went offline",
      "timestamp": "2024-12-02T12:29:00.000Z"
    },
    {
      "id": 2,
      "deviceId": "simdevice0128",
      "severity": "warning",
      "message": "High temperature detected: 38.5°C",
      "timestamp": "2024-12-02T12:28:30.000Z"
    }
  ],
  "activityTimeline": [
    {
      "timestamp": "2024-12-02T12:10:00.000Z",
      "online": 845,
      "offline": 55
    },
    {
      "timestamp": "2024-12-02T12:15:00.000Z",
      "online": 848,
      "offline": 52
    },
    {
      "timestamp": "2024-12-02T12:20:00.000Z",
      "online": 850,
      "offline": 50
    }
  ]
}
```

### JSON 파일을 사용하여 화면에 표시하는 방법

#### 옵션 1: Static JSON 파일 사용 (개발/테스트용)

```javascript
// public/data/devices.json 파일을 로드
async function loadDevicesFromJSON() {
  try {
    const response = await fetch('/data/devices.json');
    const data = await response.json();
    
    // 화면에 표시
    renderDevices(data.devices);
    updateSummary(data.summary);
  } catch (error) {
    console.error('Error loading devices:', error);
  }
}

function renderDevices(devices) {
  const grid = document.getElementById('deviceGrid');
  grid.innerHTML = '';
  
  devices.forEach((device, index) => {
    const pixel = document.createElement('div');
    pixel.className = `device-pixel ${device.status}`;
    pixel.dataset.deviceId = device.deviceId;
    pixel.addEventListener('click', () => showDeviceDetails(device));
    grid.appendChild(pixel);
  });
}
```

#### 옵션 2: API에서 동적으로 가져오기 (프로덕션용)

```javascript
async function loadDevicesFromAPI() {
  try {
    // API 엔드포인트에서 데이터 가져오기
    const response = await fetch('/api/iot/devices?limit=1000', {
      credentials: 'include'
    });
    
    const result = await response.json();
    
    if (result.success) {
      renderDevices(result.data.devices);
      updateSummary(result.data.pagination);
    }
  } catch (error) {
    console.error('Error loading devices from API:', error);
    // Fallback: JSON 파일에서 로드
    loadDevicesFromJSON();
  }
}
```

---

## Production 모드 구현 가이드 (Production Mode Implementation)

### 단계별 가이드

#### Phase 1: 데이터베이스 스키마 추가

**1. IoT Settings Entity 생성**

파일: `src/database/entities/iot-settings.entity.ts`

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('iot_settings')
export class IoTSettings {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User)
  user: User;

  @Column()
  apiBaseUrl: string;

  @Column({ nullable: true })
  apiKey: string;

  @Column({ default: '/devices/{device_id}/status' })
  statusEndpoint: string;

  @Column({ default: 30 })
  pollingInterval: number;

  @Column({ default: 'simdevice' })
  deviceIdPattern: string;

  @Column({ default: 1 })
  deviceStartRange: number;

  @Column({ default: 1000 })
  deviceEndRange: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

**2. IoT Device Entity 생성**

파일: `src/database/entities/iot-device.entity.ts`

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('iot_devices')
export class IoTDevice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  deviceId: string;

  @Column()
  type: string; // Sensor, Gateway, Controller, Actuator, Camera

  @Column()
  location: string;

  @Column({ default: 'offline' })
  status: string; // online, warning, offline, maintenance

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  temperature: number;

  @Column({ nullable: true })
  humidity: number;

  @Column({ type: 'timestamp', nullable: true })
  lastSeen: Date;

  @Column('jsonb', { nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### Phase 2: IoT 모듈 생성

**1. Module 생성**

```bash
nest g module modules/iot
nest g service modules/iot
nest g controller modules/iot
```

**2. IoT Service 구현**

파일: `src/modules/iot/iot.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IoTSettings } from '../../database/entities/iot-settings.entity';
import { IoTDevice } from '../../database/entities/iot-device.entity';

@Injectable()
export class IoTService {
  constructor(
    @InjectRepository(IoTSettings)
    private iotSettingsRepository: Repository<IoTSettings>,
    @InjectRepository(IoTDevice)
    private iotDeviceRepository: Repository<IoTDevice>,
  ) {}

  async getSettings(userId: number): Promise<IoTSettings> {
    return this.iotSettingsRepository.findOne({ where: { user: { id: userId } } });
  }

  async saveSettings(userId: number, settings: Partial<IoTSettings>): Promise<IoTSettings> {
    const existing = await this.getSettings(userId);
    
    if (existing) {
      return this.iotSettingsRepository.save({ ...existing, ...settings });
    }
    
    return this.iotSettingsRepository.save({ ...settings, user: { id: userId } as any });
  }

  async getDevices(page: number = 1, limit: number = 100, status?: string): Promise<any> {
    const query = this.iotDeviceRepository.createQueryBuilder('device');
    
    if (status && status !== 'all') {
      query.where('device.status = :status', { status });
    }
    
    query.skip((page - 1) * limit).take(limit);
    
    const [devices, total] = await query.getManyAndCount();
    
    return {
      devices,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getDeviceById(deviceId: string): Promise<IoTDevice> {
    return this.iotDeviceRepository.findOne({ where: { deviceId } });
  }

  async getDashboardStats(): Promise<any> {
    const summary = await this.iotDeviceRepository
      .createQueryBuilder('device')
      .select('device.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('device.status')
      .getRawMany();

    const deviceTypes = await this.iotDeviceRepository
      .createQueryBuilder('device')
      .select('device.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('device.type')
      .getRawMany();

    return {
      summary: summary.reduce((acc, item) => {
        acc[item.status] = parseInt(item.count);
        return acc;
      }, {}),
      deviceTypes: deviceTypes.reduce((acc, item) => {
        acc[item.type] = parseInt(item.count);
        return acc;
      }, {}),
      systemHealth: {
        networkLatency: Math.floor(Math.random() * 50) + 10,
        cpuUsage: Math.floor(Math.random() * 40) + 30,
        memoryUsage: Math.floor(Math.random() * 30) + 45,
        throughput: (Math.random() * 50 + 20).toFixed(1),
      },
    };
  }
}
```

**3. IoT Controller 구현**

파일: `src/modules/iot/iot.controller.ts`

```typescript
import { Controller, Get, Post, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { IoTService } from './iot.service';

@Controller('api/iot')
@UseGuards(JwtAuthGuard)
export class IoTController {
  constructor(private readonly iotService: IoTService) {}

  @Get('settings')
  async getSettings(@Req() req) {
    return {
      success: true,
      data: await this.iotService.getSettings(req.user.id),
    };
  }

  @Post('settings')
  async saveSettings(@Req() req, @Body() settings: any) {
    return {
      success: true,
      message: 'IoT settings saved successfully',
      data: await this.iotService.saveSettings(req.user.id, settings),
    };
  }

  @Get('devices')
  async getDevices(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 100,
    @Query('status') status?: string,
  ) {
    return {
      success: true,
      data: await this.iotService.getDevices(page, limit, status),
    };
  }

  @Get('devices/:deviceId')
  async getDevice(@Param('deviceId') deviceId: string) {
    return {
      success: true,
      data: await this.iotService.getDeviceById(deviceId),
    };
  }

  @Get('dashboard/stats')
  async getDashboardStats() {
    return {
      success: true,
      data: await this.iotService.getDashboardStats(),
    };
  }

  @Post('devices/bulk-action')
  async executeBulkAction(@Body() body: any) {
    // TODO: Implement bulk action logic
    // This would typically use a queue (Bull/BullMQ) for async processing
    return {
      success: true,
      data: {
        jobId: `job_${Date.now()}`,
        action: body.action,
        status: 'processing',
      },
    };
  }
}
```

#### Phase 3: Frontend 수정

**iot-dashboard.hbs 수정**

```javascript
// 시뮬레이션 모드와 프로덕션 모드 전환
const USE_API = true; // true면 API 사용, false면 시뮬레이션

async function initDevices() {
    if (USE_API) {
        // API에서 데이터 가져오기
        try {
            const response = await fetch('/api/iot/devices?limit=1000', {
                credentials: 'include'
            });
            const result = await response.json();
            
            if (result.success) {
                devices = result.data.devices;
                renderDeviceGrid();
                updateStats();
            }
        } catch (error) {
            console.error('Error fetching devices:', error);
            // Fallback to simulation
            initDevicesSimulation();
        }
    } else {
        // 시뮬레이션 모드
        initDevicesSimulation();
    }
}

function initDevicesSimulation() {
    // 기존 시뮬레이션 코드
    devices = [];
    for (let i = 0; i < TOTAL_DEVICES; i++) {
        devices.push({
            id: `DEV-${String(i + 1).padStart(4, '0')}`,
            deviceId: `simdevice${String(i + 1).padStart(4, '0')}`,
            type: DEVICE_TYPES[Math.floor(Math.random() * DEVICE_TYPES.length)],
            location: DEVICE_LOCATIONS[Math.floor(Math.random() * DEVICE_LOCATIONS.length)],
            status: getRandomStatus(),
            temperature: (20 + Math.random() * 15).toFixed(1),
            humidity: (40 + Math.random() * 30).toFixed(0),
            lastSeen: new Date(Date.now() - Math.random() * 300000).toISOString()
        });
    }
    renderDeviceGrid();
    updateStats();
}
```

**iot-settings.hbs 수정**

```javascript
// API 설정 저장
document.getElementById('apiConfigForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const config = {
        apiBaseUrl: document.getElementById('apiBaseUrl').value,
        apiKey: document.getElementById('apiKey').value,
        statusEndpoint: document.getElementById('statusEndpoint').value,
        pollingInterval: parseInt(document.getElementById('pollingInterval').value)
    };
    
    try {
        const response = await fetch('/api/iot/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(config)
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Also save to localStorage as backup
            localStorage.setItem('iotApiConfig', JSON.stringify(config));
            addLogEntry('config', 'Configuration saved successfully', 'success');
            showToast('Configuration saved successfully!', 'success');
        }
    } catch (error) {
        console.error('Error saving config:', error);
        showToast('Failed to save configuration', 'danger');
    }
});
```

#### Phase 4: 환경 변수 추가

`.env` 파일에 IoT 관련 설정 추가:

```env
# IoT Configuration
IOT_MODE=production  # demo 또는 production
IOT_API_URL=https://api.iot-provider.com/v1
IOT_API_KEY=your-iot-api-key
IOT_POLLING_INTERVAL=30
```

---

## 설정 수정 방법 (How to Modify Settings)

### 1. 데모 모드에서 설정 변경

현재 데모 모드에서는 브라우저의 localStorage를 사용합니다.

**브라우저에서 직접 수정:**

1. 브라우저 개발자 도구 열기 (F12)
2. Console 탭 이동
3. 다음 명령어 실행:

```javascript
// 현재 설정 확인
console.log(JSON.parse(localStorage.getItem('iotApiConfig')));

// 설정 수정
const newConfig = {
  apiBaseUrl: "https://api.example.com/v1",
  apiKey: "new-api-key",
  statusEndpoint: "/devices/{device_id}/status",
  pollingInterval: 60
};
localStorage.setItem('iotApiConfig', JSON.stringify(newConfig));

// 페이지 새로고침
location.reload();
```

**UI에서 수정:**

1. `http://localhost:3000/iot-settings` 접속
2. REST API Configuration 섹션에서 값 입력
3. "Save Configuration" 버튼 클릭

### 2. 프로덕션 모드에서 설정 변경

프로덕션 모드에서는 데이터베이스에 저장됩니다.

**UI에서 수정:**

1. `http://localhost:3000/iot-settings` 접속
2. 설정 값 입력
3. "Save Configuration" 버튼 클릭
4. 서버의 `/api/iot/settings` API를 통해 데이터베이스에 저장됨

**API를 통한 직접 수정:**

```bash
curl -X POST http://localhost:3000/api/iot/settings \
  -H "Content-Type: application/json" \
  -H "Cookie: auth_token=YOUR_JWT_TOKEN" \
  -d '{
    "apiBaseUrl": "https://api.example.com/v1",
    "apiKey": "new-api-key",
    "statusEndpoint": "/devices/{device_id}/status",
    "pollingInterval": 60
  }'
```

### 3. 코드에서 기본값 수정

**파일: `views/iot-settings.hbs`**

```javascript
// 기본값 변경
function loadConfiguration() {
    const savedConfig = localStorage.getItem('iotApiConfig');
    if (savedConfig) {
        const config = JSON.parse(savedConfig);
        document.getElementById('apiBaseUrl').value = config.apiBaseUrl || '';
        document.getElementById('apiKey').value = config.apiKey || '';
        document.getElementById('statusEndpoint').value = config.statusEndpoint || '/devices/{device_id}/status';
        document.getElementById('pollingInterval').value = config.pollingInterval || 30;
    } else {
        // 여기서 기본값 설정
        document.getElementById('apiBaseUrl').value = 'https://api.mycompany.com/v1';
        document.getElementById('statusEndpoint').value = '/iot/devices/{device_id}';
        document.getElementById('pollingInterval').value = 45;
    }
}
```

### 4. 환경 변수를 통한 설정

`.env` 파일 수정:

```env
# IoT 기본 설정
IOT_DEFAULT_API_URL=https://api.mycompany.com/v1
IOT_DEFAULT_POLLING_INTERVAL=30
IOT_DEFAULT_STATUS_ENDPOINT=/devices/{device_id}/status
```

서버 코드에서 환경 변수 사용:

```typescript
// src/modules/iot/iot.service.ts
async getSettings(userId: number): Promise<IoTSettings> {
  const settings = await this.iotSettingsRepository.findOne({ 
    where: { user: { id: userId } } 
  });
  
  // 설정이 없으면 환경 변수 기본값 사용
  if (!settings) {
    return {
      apiBaseUrl: process.env.IOT_DEFAULT_API_URL || '',
      statusEndpoint: process.env.IOT_DEFAULT_STATUS_ENDPOINT || '/devices/{device_id}/status',
      pollingInterval: parseInt(process.env.IOT_DEFAULT_POLLING_INTERVAL) || 30,
    } as IoTSettings;
  }
  
  return settings;
}
```

---

## 추가 참고사항 (Additional Notes)

### 보안 고려사항

1. **API 키 보안**
   - API 키는 서버에서만 사용하고 클라이언트에 노출하지 않음
   - 데이터베이스에 저장 시 암호화 권장
   - 마스킹하여 표시 (예: `sk_live_***xyz`)

2. **인증**
   - 모든 IoT API 엔드포인트는 JWT 인증 필요
   - Rate limiting 적용 권장

3. **데이터 검증**
   - 입력값 검증 (class-validator 사용)
   - API 응답 검증

### 성능 최적화

1. **대량 디바이스 처리**
   - 페이지네이션 사용 (한 번에 100~1000개)
   - 실시간 업데이트는 WebSocket 또는 Server-Sent Events 사용
   - 백그라운드 작업은 Queue (Bull/BullMQ) 사용

2. **캐싱**
   - Redis에 자주 조회되는 데이터 캐싱
   - 대시보드 통계는 5초 캐시

3. **데이터베이스 인덱스**
   - `deviceId`, `status`, `type`, `location`에 인덱스 추가

### 테스트

```bash
# 개발 서버 시작
npm run start:dev

# IoT 페이지 접속
# 1. 먼저 로그인: http://localhost:3000/login
# 2. 대시보드: http://localhost:3000/iot-dashboard
# 3. 설정: http://localhost:3000/iot-settings
```

---

## 문의 및 지원 (Support)

추가 질문이나 도움이 필요하시면:

- GitHub Issues: https://github.com/bedro96/nodejs-dev/issues
- 이메일: support@yourapp.com

---

**문서 버전**: 1.0.0  
**최종 업데이트**: 2024-12-02  
**작성자**: GitHub Copilot Agent
