import Geocoder from 'react-native-geocoding'; // ←追記部分
import React from 'react';
import {
  Text, View, ScrollView, ActivityIndicator, Image, TouchableOpacity, Modal,
  Dimensions, Platform
} from 'react-native';
import MapView from 'react-native-maps'; // ←追記部分
import { connect } from 'react-redux'; // ←追記部分
import * as actions from '../actions'; // ←追記部分

const SCREEN_WIDTH = Dimensions.get('window').width; // ←追記部分
const MAP_ZOOM_RATE = 15.0; // ←追記部分

class DetailScreen extends React.Component {
  constructor(props) { // ← おまじないの入力 props
    super(props); // ← おまじないの文 super(props);

    this.state = {
      isMapLoaded: false,
      initialRegion: {
        latitude: 35.7090,
        longitude: 139.7320,
        latitudeDelta: MAP_ZOOM_RATE,
        longitudeDelta: MAP_ZOOM_RATE * 2.25
      },
      // モーダルを表示するか否か
      modalVisible: false, // ←追記部分
      // モーダルに表示する画像の保存場所
      modalImageURI: require('../assets/image_placeholder.png'), // ←追記部分
    };
  }
  // 非同期処理が含まれている関数は最初に`async`を付ける
  async componentDidMount() {
    Geocoder.init('AIzaSyBEMkIwoKPtfsafiUFZFV9cHexEGNoMSZ8');

    let result = await Geocoder.from(this.props.detailReview.country);

    this.setState({
      isMapLoaded: true,
      initialRegion: {
        latitude: result.results[0].geometry.location.lat,
        longitude: result.results[0].geometry.location.lng,
        latitudeDelta: MAP_ZOOM_RATE,
        longitudeDelta: MAP_ZOOM_RATE * 2.25
      }
    });
  }
  renderImages() {
    const imageArray = [
      { isImage: false, uri: require('../assets/image_placeholder.png') },
      { isImage: false, uri: require('../assets/image_placeholder.png') },
      { isImage: false, uri: require('../assets/image_placeholder.png') },
    ];

    for (let i = 0; i < this.props.detailReview.imageURIs.length; i++) {
      imageArray[i].isImage = true;
      imageArray[i].uri = this.props.detailReview.imageURIs[i];
    }

    return (
      <View style={{ flexDirection: 'row' }}>
        {imageArray.map((image, index) => {
          return (
            <TouchableOpacity
              key={index}
              onPress={() => this.setState({
                modalVisible: image.isImage,
                modalImageURI: image.uri
              })}
            >
              <Image
                style={{ height: SCREEN_WIDTH / 3, width: SCREEN_WIDTH / 3 }}
                source={image.uri}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  render() {
    if (this.state.isMapLoaded === false) {
      return (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator size="large" />
        </View>
      );
    }
    return (
      <View style={{ flex: 1 }}>
        <Modal
          visible={this.state.modalVisible}
          animationType="fade"
          transparent={false}
        >
          <View style={{ flex: 1, backgroundColor: 'black' }}>
            <TouchableOpacity // ←追記ここから
              // 画面一杯、かつ縦方向横方向共に中央寄せ
              style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
              // タッチされたら、モーダルを非表示にする
              onPress={() => this.setState({ modalVisible: false })}
            >
              <Image // ←追記ここから
                // 縦も横も同じサイズ(スマホ画面の横幅)、つまり正方形画像
                style={{ height: SCREEN_WIDTH, width: SCREEN_WIDTH }}
                // 表示する画像のソース
                source={this.state.modalImageURI}
              />
            </TouchableOpacity>
          </View>
        </Modal>
        <ScrollView>
          <View style={{ alignItems: 'center', padding: 20 }}>
            <Text style={{ fontSize: 30, padding: 5 }}>{this.props.detailReview.country}
            </Text>
            <Text style={{ padding: 5 }}>{this.props.detailReview.dateFrom} ~ {this.props.detailReview.dateTo}
            </Text>
          </View>
          <MapView // ←追記ここから
            style={{ height: SCREEN_WIDTH }} // 高さをスマホ画面横幅と一緒にする(つまり正方形サイズ)
            scrollEnabled={false} // 地図上をスクロールできないようにする
            cacheEnabled={Platform.OS === 'android'} // Androidだけキャッシュをありにする
            initialRegion={this.state.initialRegion} // `this.state`の方の`initialRegion`に合わせる
          />
          {this.renderImages()}
        </ScrollView>
      </View>
    );
  }
}

const mapStateToProps = (state) => { // ←追記ここから
  return {
    detailReview: state.review.detailReview
  };
}; // ←追記ここまで

export default connect(mapStateToProps, actions)(DetailScreen); // ←括弧を忘れずに
