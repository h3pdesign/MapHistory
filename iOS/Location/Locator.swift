import CoreLocation
import Observation

/// Asks once where the person is, for the history around them. iPhone, iPad, Vision Pro and Watch share it. Nothing is stored or sent.
@MainActor @Observable
final class Locator: NSObject, CLLocationManagerDelegate {
    enum State: Equatable {
        case idle, waiting, denied, missing
        case found(longitude: Double, latitude: Double)
    }
    private(set) var state = State.idle
    /// Hears each answer, for the web page that cannot watch the state.
    @ObservationIgnored var onAnswer: ((State) -> Void)?
    @ObservationIgnored private let manager = CLLocationManager()

    override init() {
        super.init()
        manager.desiredAccuracy = kCLLocationAccuracyHundredMeters
        manager.delegate = self
    }

    func ask() {
        state = .waiting
        proceed()
    }

    private func proceed() {
        switch manager.authorizationStatus {
        case .notDetermined: manager.requestWhenInUseAuthorization()
        case .denied, .restricted: answer(.denied)
        default: manager.requestLocation()
        }
    }

    private func answer(_ result: State) {
        guard state == .waiting else { return }
        state = result
        onAnswer?(result)
    }

    // The manager was made on the main thread, so it also calls there.
    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        MainActor.assumeIsolated {
            // The first call comes before the person has chosen.
            if state == .waiting, self.manager.authorizationStatus != .notDetermined { proceed() }
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let spot = locations.last?.coordinate else { return }
        let (longitude, latitude) = (spot.longitude, spot.latitude)
        MainActor.assumeIsolated { answer(.found(longitude: longitude, latitude: latitude)) }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: any Error) {
        let denied = (error as? CLError)?.code == .denied
        MainActor.assumeIsolated { answer(denied ? .denied : .missing) }
    }
}
