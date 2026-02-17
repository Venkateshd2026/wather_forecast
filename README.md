# Weather App (Weatherstack API)

React front-end for the [Weatherstack API](https://docs.apilayer.com/weatherstack/docs/api-documentation). Glassmorphism UI, white background, red buttons.

## API features (by plan)

| Endpoint     | Description              | Plan          |
|-------------|--------------------------|---------------|
| **/current**   | Real-time weather        | Free and above |
| **/historical** | Historical weather (date or range) | Standard+ |
| **/forecast**  | Up to 14 days forecast   | Professional+ |
| **/marine**    | Marine weather by coordinates | Standard+ |
| **/locations** | Location autocomplete    | Standard+ |

Query can be: **city name**, **ZIP** (UK/Canada/US), **lat,lon**, or **IP**. Units: metric (m).

## Run

```bash
cd C:\Users\ASUS\Desktop\weather
npm install
npm run dev
```

Open **http://localhost:5173**

## Build

```bash
npm run build
npm run preview
```

API key is set in `src/weatherService.js`. For a free Weatherstack key, sign up at [weatherstack.com/signup/free](https://weatherstack.com/signup/free).
